import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ImportadorasCategorias from "@/pages/importadoras/ImportadorasCategorias";
import { categoryShowcaseVisuals } from "./category-showcase-assets";
const navigate = vi.fn();
let state: { data: Array<{id:number;slug:string;categoria:string;count:number;isNew:boolean}>; isLoading:boolean; error:unknown };
vi.mock("react-router-dom", () => ({ useNavigate: () => navigate }));
vi.mock("@/hooks/useSupabaseCategories", () => ({ useSupabaseCategories: () => state }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const setup = () => {
 state = { data: [{id:71,slug:"utilidades-domesticas",categoria:"UTILIDADES DOMESTICAS",count:3,isNew:false},{id:29,slug:"acessorios-e-lacos",categoria:"ACESSÓRIOS E LAÇOS",count:1,isNew:true}],isLoading:false,error:null };
};
describe("category storefront preserves live behavior", () => {
 it("uses live counts and IDs, alphabetical presentation, native actions and real slugs", () => {
  setup();const { rerender } = render(<ImportadorasCategorias />);
  const cards = document.querySelectorAll<HTMLButtonElement>(".importadoras-category-card");
  expect([...cards].map(c => c.dataset.categorySlug)).toEqual(["acessorios-e-lacos","utilidades-domesticas"]);
  expect(screen.getByText("1 Importadora")).toBeTruthy();expect(screen.getByText("3 Importadoras")).toBeTruthy();expect(screen.getAllByText("NOVA")).toHaveLength(1);
  fireEvent.click(cards[0]);expect(navigate).toHaveBeenCalledWith("/fornecedores/importadoras-25/categoria/acessorios-e-lacos");
  fireEvent.click(screen.getByRole("button",{name:"Voltar para Importadoras 25 de Março"}));expect(navigate).toHaveBeenLastCalledWith("/fornecedores/importadoras-25");
  state.data[0].count=47;rerender(<ImportadorasCategorias />);expect(screen.getByText("47 Importadoras")).toBeTruthy();
 });
 it("preserves loading, error and empty states", () => {
  setup();state={data:[],isLoading:true,error:null};const {rerender}=render(<ImportadorasCategorias />);expect(screen.getByRole("status")).toBeTruthy();
  state={data:[],isLoading:false,error:new Error("offline")};rerender(<ImportadorasCategorias />);expect(screen.getByRole("alert")).toBeTruthy();
  state={data:[],isLoading:false,error:null};rerender(<ImportadorasCategorias />);expect(screen.getByText("Nenhuma categoria disponível no momento.")).toBeTruthy();
 });
 it("registers the 15 real presentations, with all supplied photographs", () => {
  expect(categoryShowcaseVisuals).toHaveLength(15);expect(new Set(categoryShowcaseVisuals.map(v=>v.slug)).size).toBe(15);
  expect(categoryShowcaseVisuals.filter(v=>v.image&&v.retina)).toHaveLength(15);
  const missing=categoryShowcaseVisuals.filter(v=>!v.image);expect(missing).toEqual([]);
  setup();state.data=[{id:501,slug:"aviamentos-armarinhos-e-artesanato",categoria:"AVIAMENTOS, ARMARINHOS E ARTESANATO",count:6,isNew:false}];render(<ImportadorasCategorias />);
  const card=document.querySelector<HTMLButtonElement>(".importadoras-category-card")!;expect(card.querySelector("img")?.getAttribute("src")).toContain("aviamentos-armarinhos-e-artesanato");fireEvent.click(card);expect(navigate).toHaveBeenCalledWith("/fornecedores/importadoras-25/categoria/aviamentos-armarinhos-e-artesanato");
 });
});
