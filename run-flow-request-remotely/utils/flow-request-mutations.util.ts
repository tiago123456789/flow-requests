import { getDb } from "../db/knex.ts";
import {
  encodeJsonbValue,
  encryptFlowBlobForJsonb,
  maybeDecryptFlowBlob,
} from "./crypto.util.ts";

export class FlowRequestNameConflictError extends Error {
  constructor(name: string) {
    super(`a flow request named "${name}" already exists`);
  }
}

async function decryptDataRecord(value: unknown): Promise<Record<string, any>> {
  let decrypted = await maybeDecryptFlowBlob(value);
  if (typeof decrypted === "string") {
    try {
      decrypted = JSON.parse(decrypted);
    } catch {
      return {};
    }
  }
  return decrypted && typeof decrypted === "object" && !Array.isArray(decrypted)
    ? decrypted as Record<string, any>
    : {};
}

export async function renameFlowRequest(
  id: string,
  name: string,
): Promise<{ id: string; name: string } | null> {
  const db = getDb();

  return await db.transaction(async (trx) => {
    const flowRequest = await trx("flow_requests")
      .where("id", id)
      .forUpdate()
      .first();
    if (!flowRequest) return null;

    const taken = await trx("flow_requests")
      .where("name", name)
      .whereNot("id", id)
      .first("id");
    if (taken) throw new FlowRequestNameConflictError(name);

    const data = await decryptDataRecord(flowRequest.data);
    await trx("flow_requests").where("id", id).update({
      name,
      data: await encryptFlowBlobForJsonb({ ...data, name }),
    });

    return { id, name };
  });
}

/**
 * Replaces the flow (and optionally the plugins) of an existing flow request,
 * matched by id. Name, description and schema are left untouched.
 */
export async function updateFlowRequest(
  id: string,
  changes: { flow: Record<string, any>; plugins?: any[] },
): Promise<{ id: string; name: string } | null> {
  const db = getDb();

  return await db.transaction(async (trx) => {
    const flowRequest = await trx("flow_requests")
      .where("id", id)
      .forUpdate()
      .first();
    if (!flowRequest) return null;

    const data = await decryptDataRecord(flowRequest.data);
    const nextData: Record<string, any> = { ...data, flow: changes.flow };
    if (changes.plugins) nextData.plugins = changes.plugins;

    await trx("flow_requests").where("id", id).update({
      data: await encryptFlowBlobForJsonb(nextData),
      flow: await encryptFlowBlobForJsonb(changes.flow),
    });

    return { id, name: flowRequest.name };
  });
}

export async function duplicateFlowRequest(
  id: string,
  requestedName?: string,
): Promise<{ id: string; name: string } | null> {
  const db = getDb();

  return await db.transaction(async (trx) => {
    const flowRequest = await trx("flow_requests").where("id", id).first();
    if (!flowRequest) return null;

    let name = requestedName?.trim() ?? "";
    if (name) {
      const taken = await trx("flow_requests").where("name", name).first("id");
      if (taken) throw new FlowRequestNameConflictError(name);
    } else {
      const baseName = `${flowRequest.name} (copy`;
      const existingNames = new Set<string>(
        (await trx("flow_requests")
          .whereILike("name", `${baseName.replace(/[\\%_]/g, "\\$&")}%`)
          .pluck("name")) as string[],
      );
      name = `${baseName})`;
      for (let n = 2; existingNames.has(name); n++) {
        name = `${baseName} ${n})`;
      }
    }

    const data = await decryptDataRecord(flowRequest.data);
    const [created] = await trx("flow_requests")
      .insert({
        name,
        data: await encryptFlowBlobForJsonb({ ...data, name }),
        flow: flowRequest.flow == null ? null : encodeJsonbValue(flowRequest.flow),
        description: flowRequest.description ?? null,
        schema: encodeJsonbValue(flowRequest.schema ?? []),
      })
      .returning("id");

    return { id: created.id, name };
  });
}
