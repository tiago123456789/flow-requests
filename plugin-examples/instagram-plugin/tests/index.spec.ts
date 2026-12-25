import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import InstagramPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  accessToken: "accessToken value",
  accountId: "accountId value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Bearer accessToken value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "accessToken";
const hasCustomRequest: boolean = true;
const baseUrl = "https://service.test";

interface Case {
  action: string;
  settings: Record<string, string>;
  method: string;
  url: string;
  body?: unknown;
  bodyType?: string;
}

const cases: Case[] = [
  {
    action: "createImage",
    settings: { imageUrl: "imageUrl value", caption: "caption value", isCarouselItem: "true" },
    method: "POST",
    url: "https://service.test/accountId%20value/media",
    body: { image_url: "imageUrl value", caption: "caption value", is_carousel_item: true },
  },
  {
    action: "createCarousel",
    settings: { children: "children value", caption: "caption value" },
    method: "POST",
    url: "https://service.test/accountId%20value/media",
    body: { media_type: "CAROUSEL", children: "children value", caption: "caption value" },
  },
  {
    action: "createReel",
    settings: {
      videoUrl: "videoUrl value",
      caption: "caption value",
      coverUrl: "coverUrl value",
      shareToFeed: "true",
    },
    method: "POST",
    url: "https://service.test/accountId%20value/media",
    body: {
      media_type: "REELS",
      video_url: "videoUrl value",
      caption: "caption value",
      cover_url: "coverUrl value",
      share_to_feed: true,
    },
  },
  {
    action: "getContainerStatus",
    settings: { containerId: "containerId value", containerFields: "containerFields value" },
    method: "GET",
    url: "https://service.test/containerId%20value?fields=containerFields+value",
  },
  {
    action: "publish",
    settings: { containerId: "containerId value" },
    method: "POST",
    url: "https://service.test/accountId%20value/media_publish",
    body: { creation_id: "containerId value" },
  },
  {
    action: "listMedia",
    settings: { fields: "fields value", limit: "7" },
    method: "GET",
    url: "https://service.test/accountId%20value/media?fields=fields+value&limit=7",
  },
  {
    action: "getMedia",
    settings: { mediaId: "mediaId value", fields: "fields value" },
    method: "GET",
    url: "https://service.test/mediaId%20value?fields=fields+value",
  },
  {
    action: "listComments",
    settings: { mediaId: "mediaId value", commentFields: "commentFields value" },
    method: "GET",
    url: "https://service.test/mediaId%20value/comments?fields=commentFields+value",
  },
  {
    action: "replyToComment",
    settings: { commentId: "commentId value", message: "message value" },
    method: "POST",
    url: "https://service.test/commentId%20value/replies",
    body: { message: "message value" },
  },
  {
    action: "hideComment",
    settings: { commentId: "commentId value", hide: "true" },
    method: "POST",
    url: "https://service.test/commentId%20value?hide=true",
  },
  {
    action: "deleteComment",
    settings: { commentId: "commentId value" },
    method: "DELETE",
    url: "https://service.test/commentId%20value",
  },
  {
    action: "sendMessage",
    settings: { recipientId: "recipientId value", message: "message value" },
    method: "POST",
    url: "https://service.test/me/messages",
    body: {
      recipient: { id: "recipientId value" },
      message: { text: "message value" },
    },
  },
  {
    action: "sendImageMessage",
    settings: { recipientId: "recipientId value", imageUrl: "imageUrl value" },
    method: "POST",
    url: "https://service.test/me/messages",
    body: {
      message: {
        attachment: {
          type: "image",
          payload: { url: "imageUrl value" },
        },
      },
      recipient: { id: "recipientId value" },
    },
  },
  {
    action: "sendPrivateReply",
    settings: { commentId: "commentId value", message: "message value" },
    method: "POST",
    url: "https://service.test/me/messages",
    body: {
      recipient: { comment_id: "commentId value" },
      message: { text: "message value" },
    },
  },
  {
    action: "getMyProfile",
    settings: { profileFields: "profileFields value" },
    method: "GET",
    url: "https://service.test/me?fields=profileFields+value",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new InstagramPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("InstagramPlugin", () => {
  let fetchMock: jest.Mock<(url: string, init?: any) => Promise<Response>>;
  let response: () => Response;

  beforeEach(() => {
    response = () => json({ id: 1 });
    let calls = 0;
    fetchMock = jest.fn(async () =>
      tokenResponse && calls++ === 0 ? json(tokenResponse) : response()
    );
    (globalThis as any).fetch = fetchMock;
  });

  const lastRequest = () => fetchMock.mock.calls[fetchMock.mock.calls.length - 1]!;

  it("declares a valid config driven by the action setting", () => {
    const { name, type, properties } = plugin().getConfig();
    expect(name).toBe("InstagramPlugin");
    expect(type).toBe(name);
    expect(properties[0]!.name).toBe("action");
    expect(properties[0]!.options!.map((option) => option.value)).toEqual([
      ...cases.map(({ action }) => action),
      ...(hasCustomRequest ? ["customRequest"] : []),
    ]);
    expect(properties.every((property: any) => property.info)).toBe(true);
  });

  it.each(cases)("$action sends the expected request", async ({ action, settings, method, url, body, bodyType }) => {
    const result = await run({ ...connection, ...settings, action });
    expect(result).toEqual({ ok: true, data: { id: 1 } });

    const [requestedUrl, init] = lastRequest();
    expect(requestedUrl).toBe(url);
    expect(init.method).toBe(method);
    expect(init.headers).toMatchObject(expectedHeaders);
    if (body === undefined) {
      expect(init.body).toBeUndefined();
    } else if (bodyType === "multipart") {
      expect([...init.body.keys()].sort()).toEqual(Object.keys(body as object).sort());
    } else if (bodyType === "form") {
      expect([...new URLSearchParams(init.body).keys()]).toEqual(Object.keys(body as object));
    } else {
      expect(JSON.parse(init.body)).toEqual(body);
    }
  });

  it("rejects unknown actions and missing connection settings", async () => {
    await expect(run({ ...connection, action: "nope" })).rejects.toThrow(/unknown action/i);
    if (plugin().getConfig().properties.some((p) => p.required && p.name in connection && !p.default)) {
      await expect(run({ ...cases[0]!.settings, action: cases[0]!.action })).rejects.toThrow(/is required/);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns API and network failures as structured errors without secrets", async () => {
    const settings = { ...connection, ...cases[0]!.settings, action: cases[0]!.action };
    const secret = connection[secretSetting] ?? "none";
    response = () => json({ message: `denied for ${secret}` }, 401);
    const denied = await run(settings);
    expect(denied).toMatchObject({ ok: false, status: 401 });
    expect(denied.error).toContain("denied");
    if (secretSetting) expect(denied.error).not.toContain(secret);

    if (failureResponse) {
      fetchMock.mockImplementation(async () => json(failureResponse));
      expect((await run(settings)).ok).toBe(false);
    }
    fetchMock.mockRejectedValue(new Error("Network failure"));
    expect(await run(settings)).toMatchObject({ ok: false, error: "Network failure" });
  });

  (hasCustomRequest ? it : it.skip)("keeps custom requests on the configured service", async () => {
    const custom = { ...connection, action: "customRequest", requestMethod: "POST" };
    await run({ ...custom, requestPath: "/any/path", requestQuery: '{"q":1}', requestBody: '{"a":2}' });
    const [url, init] = lastRequest();
    expect(url.startsWith(`${baseUrl}/any/path?`)).toBe(true);
    expect(new URL(url).searchParams.get("q")).toBe("1");
    expect(JSON.parse(init.body)).toEqual({ a: 2 });

    for (const requestPath of ["https://evil.test/", "/../admin", "/%2e%2e/admin"]) {
      expect((await run({ ...custom, requestPath })).ok).toBe(false);
    }
  });
});
