import { describe, expect, it } from "vitest";
import { csvRows, makeSupplierCsv } from "./files";
import readExcel from "read-excel-file/node";
import { supplierXlsx } from "./xlsx";
import { catalogColumns, extractedProfiles, instagramURL } from "./records";

describe("supplier import and export", () => {
  it("keeps periods and underscores, and ignores emails, hashtags and Instagram content links", () => {
    expect(extractedProfiles("Promo #fitness contato teste@outro.com @Duo.Fitness_01 https://instagram.com/p/123/ instagram.com/Revisao_Loja/?ref=1"))
      .toEqual(["https://www.instagram.com/duo.fitness_01/", "https://www.instagram.com/revisao_loja/"]);
    expect(instagramURL("https://instagram.com/stories/loja/")).toBeNull();
    expect(instagramURL("https://instagram.com.outro.test/loja")).toBeNull();
    expect(instagramURL(" @LkS.Exemplo ")).toBe("https://www.instagram.com/lks.exemplo/");
    expect(instagramURL("https://m.instagram.com/LKS.Exemplo//?igsh=abc#bio")).toBe("https://www.instagram.com/lks.exemplo/");
    expect(instagramURL("instagram.com/p")).toBeNull();
    expect(instagramURL("@loja..teste")).toBeNull();
    expect(extractedProfiles("https://outroinstagram.com/loja https://outro.test/instagram.com/loja @perfil.oficial")).toEqual(["https://www.instagram.com/perfil.oficial/"]);
  });
  it("writes Excel cells as exact text, including zeros, formulas and XML metacharacters", async () => {
    const rows = [Array.from(catalogColumns), ["=1+1","000004","Rua A & B <3>","","","","","F001"]];
    const [sheet] = await readExcel(Buffer.from(supplierXlsx(rows)));
    expect(sheet.data[0]).toEqual(catalogColumns);
    expect(sheet.data[1]).toEqual(["=1+1","000004","Rua A & B <3>",null,null,null,null,"F001"]);
  });
  it("preserves zeros and quoted fields and escapes spreadsheet formulas in CSV", () => {
    const csv = makeSupplierCsv([Array.from(catalogColumns), ["=1+1","00123","Rua A, 2\nSala \"1\"","https://instagram.com/loja/","Bolsas","","","F001"]]);
    const [columns,row] = csvRows(csv.replace(/^\uFEFF/, ""));
    expect(columns).toEqual(catalogColumns);
    expect(row).toEqual(["'=1+1","00123","Rua A, 2\nSala \"1\"","https://instagram.com/loja/","Bolsas","","","F001"]);
    expect(csvRows('Nome;WhatsApp\r\n"Loja; Centro";0002')).toEqual([["Nome","WhatsApp"],["Loja; Centro","0002"]]);
  });
});
