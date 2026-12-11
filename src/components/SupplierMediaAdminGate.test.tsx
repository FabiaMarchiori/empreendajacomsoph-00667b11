import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { SupplierMediaAdminGate } from "./SupplierMediaAdminGate";

const fixture = vi.hoisted(() => ({ user: null as {id: string} | null, loading: false, rpc: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({user: fixture.user, loading: fixture.loading}) }));
vi.mock("@/components/admin/supplier-image-source", () => ({verifySupplierMediaPermission: fixture.rpc}));
function setup() {
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  return render(<MemoryRouter><QueryClientProvider client={client}><SupplierMediaAdminGate><p>Editor de imagens privado</p></SupplierMediaAdminGate></QueryClientProvider></MemoryRouter>);
}
afterEach(() => { cleanup(); fixture.user=null; fixture.loading=false; fixture.rpc.mockReset(); });
describe("SupplierMediaAdminGate", () => {
  it("does not render private content or query permission for logged-out visitors", () => {
    setup();
    expect(screen.queryByText("Editor de imagens privado")).not.toBeInTheDocument();
    expect(fixture.rpc).not.toHaveBeenCalled();
    expect(screen.getByText("404")).toBeInTheDocument();
  });
  it("denies authenticated non-admins", async () => {
    fixture.user={id:"member"};
    fixture.rpc.mockResolvedValue(false);
    setup();
    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(screen.queryByText("Editor de imagens privado")).not.toBeInTheDocument();
  });
  it("denies on permission request error", async () => {
    fixture.user={id:"member"};
    fixture.rpc.mockRejectedValue(new Error("offline"));
    setup();
    expect(await screen.findByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
    expect(screen.queryByText("Editor de imagens privado")).not.toBeInTheDocument();
  });
  it("renders only after server confirms administrator", async () => {
    fixture.user={id:"admin"};
    fixture.rpc.mockResolvedValue(true);
    setup();
    expect(await screen.findByText("Editor de imagens privado")).toBeInTheDocument();
    expect(fixture.rpc).toHaveBeenCalledTimes(1);
  });
});
