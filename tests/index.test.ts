import { describe, it, expect, vi, beforeEach } from "vitest";
import { ApiError } from "@lyeve-labs/client";
import { CmsProvider, useQuery, useMutation } from "../src/index.js";

// Need React for hooks testing
import { createElement, type ReactNode } from "react";
import { render, renderHook, act } from "@testing-library/react";

function wrapper(config: { baseUrl?: string } = {}) {
  return ({ children }: { children: ReactNode }) =>
    createElement(
      CmsProvider,
      { config: { baseUrl: config.baseUrl ?? "http://localhost:3001" } },
      children,
    );
}

describe("CmsProvider", () => {
  it("provides context to children", () => {
    const { result } = renderHook(() => useQuery((c) => c.get("/test")), {
      wrapper: wrapper(),
    });
    expect(result.current).toBeDefined();
  });
});

describe("useQuery", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async (_url: string, _init?: RequestInit) =>
          new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { "content-type": "application/json" },
          }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("starts in loading state", () => {
    const { result } = renderHook(() => useQuery((c) => c.get("/test")), {
      wrapper: wrapper(),
    });
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("resolves data after fetch", async () => {
    const { result } = renderHook(
      () => useQuery((c) => c.get<{ ok: boolean }>("/test")),
      { wrapper: wrapper() },
    );
    await vi.waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual({ ok: true });
    expect(result.current.error).toBeNull();
  });

  it("catches errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: "not found" }), {
            status: 404,
            headers: { "content-type": "application/json" },
          }),
      ),
    );
    const { result } = renderHook(() => useQuery((c) => c.get("/missing")), {
      wrapper: wrapper(),
    });
    await vi.waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeInstanceOf(ApiError);
    expect(result.current.data).toBeNull();
  });

  it("refetch triggers a new request", async () => {
    let count = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        count++;
        return new Response(JSON.stringify({ count }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }),
    );
    const { result } = renderHook(
      () => useQuery((c) => c.get<{ count: number }>("/test"), []),
      { wrapper: wrapper() },
    );
    await vi.waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual({ count: 1 });

    await act(() => {
      result.current.refetch();
    });
    await vi.waitFor(() => expect(result.current.data).toEqual({ count: 2 }));
  });

  it("throws without CmsProvider", () => {
    expect(() => renderHook(() => useQuery((c) => c.get("/test")))).toThrow(
      "CmsProvider must wrap your component tree",
    );
  });
});

describe("useMutation", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        const body = JSON.parse((init as RequestInit).body as string);
        return new Response(JSON.stringify({ id: "new-1", ...body }), {
          status: 201,
          headers: { "content-type": "application/json" },
        });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("starts not loading", () => {
    const { result } = renderHook(
      () =>
        useMutation((c, v: { name: string }) =>
          c.post<{ id: string }>("/items", v),
        ),
      { wrapper: wrapper() },
    );
    const [mutate, state] = result.current;
    expect(typeof mutate).toBe("function");
    expect(state.loading).toBe(false);
  });

  it("returns result after mutation", async () => {
    const { result } = renderHook(
      () =>
        useMutation((c, v: { name: string }) =>
          c.post<{ id: string }>("/items", v),
        ),
      { wrapper: wrapper() },
    );
    let data: { id: string } | null = null;
    await act(async () => {
      data = await result.current[0]({ name: "test" });
    });
    expect(data).toEqual({ id: "new-1", name: "test" });
  });
});

describe("CmsProvider set up as the README shows", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let refetch: () => void = () => {};

  function Schemas() {
    const query = useQuery((c) => c.get("/api/schemas"));
    refetch = query.refetch;
    return createElement("p", null, String(query.loading));
  }

  function App({ token }: { token: string }) {
    return createElement(
      CmsProvider,
      {
        config: {
          baseUrl: "https://cms.example.com",
          getHeaders: () => ({ Authorization: `Bearer ${token}` }),
        },
      },
      createElement(Schemas),
    );
  }

  beforeEach(() => {
    fetchMock = vi.fn(
      async () =>
        new Response("[]", {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetches once while its parent renders again", async () => {
    const view = render(createElement(App, { token: "a" }));
    for (let i = 0; i < 3; i++) {
      await act(async () => {
        view.rerender(createElement(App, { token: "a" }));
      });
    }

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends the latest headers on the next request", async () => {
    const view = render(createElement(App, { token: "a" }));
    await act(async () => {
      view.rerender(createElement(App, { token: "b" }));
    });
    await act(async () => {
      refetch();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const init = fetchMock.mock.calls[1][1] as RequestInit;
    expect(init.headers).toMatchObject({ Authorization: "Bearer b" });
  });
});

describe("useQuery when a run is superseded", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function json(body: unknown): Response {
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }

  it("aborts the previous request and keeps the newer answer", async () => {
    let answerFirst: (r: Response) => void = () => {};
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(
        () => new Promise<Response>((resolve) => (answerFirst = resolve)),
      )
      .mockImplementation(async () => json({ run: 2 }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(
      () => useQuery((c) => c.get<{ run: number }>("/test")),
      { wrapper: wrapper() },
    );
    await act(async () => {
      result.current.refetch();
    });
    await vi.waitFor(() => expect(result.current.data).toEqual({ run: 2 }));
    await act(async () => {
      answerFirst(json({ run: 1 }));
    });

    const first = fetchMock.mock.calls[0][1] as RequestInit;
    expect(first.signal?.aborted).toBe(true);
    expect(result.current.data).toEqual({ run: 2 });
  });

  it("resolves and drops a superseded answer without AbortSignal.any", async () => {
    const any = Object.getOwnPropertyDescriptor(AbortSignal, "any");
    Reflect.deleteProperty(AbortSignal, "any");
    try {
      expect(typeof AbortSignal.any).toBe("undefined");
      let answerFirst: (r: Response) => void = () => {};
      const fetchMock = vi
        .fn()
        .mockImplementationOnce(
          () => new Promise<Response>((resolve) => (answerFirst = resolve)),
        )
        .mockImplementation(async () => json({ run: 2 }));
      vi.stubGlobal("fetch", fetchMock);

      const { result } = renderHook(
        () => useQuery((c) => c.get<{ run: number }>("/test")),
        { wrapper: wrapper() },
      );
      await act(async () => {
        result.current.refetch();
      });
      await vi.waitFor(() => expect(result.current.data).toEqual({ run: 2 }));
      await act(async () => {
        answerFirst(json({ run: 1 }));
      });

      expect(result.current.error).toBeNull();
      expect(result.current.data).toEqual({ run: 2 });
    } finally {
      if (any) Object.defineProperty(AbortSignal, "any", any);
    }
  });

  it("aborts the request in flight on unmount", () => {
    const fetchMock = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetchMock);

    const { unmount } = renderHook(() => useQuery((c) => c.get("/test")), {
      wrapper: wrapper(),
    });
    unmount();

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.signal?.aborted).toBe(true);
  });
});
