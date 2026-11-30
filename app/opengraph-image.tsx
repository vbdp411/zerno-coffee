import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "ЗЕРНО — кофе, который обжарили во вторник";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "node_modules/@fontsource/dela-gothic-one/files");

/** OG-картинка собирается при сборке из той же дизайн-системы, что и сайт. */
export default async function OpenGraphImage() {
  const [cyr, lat] = await Promise.all([
    readFile(join(fontDir, "dela-gothic-one-cyrillic-400-normal.woff")),
    readFile(join(fontDir, "dela-gothic-one-latin-400-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#F3EBDD",
          color: "#1E1A17",
          fontFamily: "Dela",
          padding: 64,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ fontSize: 34, color: "#A3341F", letterSpacing: 4 }}>ОБЖАРОЧНАЯ ЗЕРНО</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 0.95 }}>
            <span>КОФЕ, КОТОРЫЙ</span>
            <span>ОБЖАРИЛИ</span>
            <span style={{ color: "#A3341F" }}>ВО ВТОРНИК</span>
          </div>
          <div style={{ fontSize: 26 }}>ДОСТАВКА ПО РОССИИ / ПОДПИСКА -10%</div>
        </div>
        {/* пачка */}
        <div style={{ display: "flex", position: "relative", width: 300, alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              width: 250,
              height: 340,
              background: "#D9A441",
              border: "5px solid #1E1A17",
              borderRadius: 8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: 70,
              transform: "rotate(-5deg)",
            }}
          >
            <div
              style={{
                width: 160,
                height: 190,
                background: "#F3EBDD",
                border: "4px solid #1E1A17",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
              }}
            >
              <span>ЗЕРНО</span>
              <span style={{ fontSize: 18, marginTop: 10 }}>ЛОТ 052</span>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              right: -10,
              bottom: 30,
              width: 150,
              height: 150,
              borderRadius: 999,
              border: "6px solid #C8402A",
              color: "#C8402A",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              transform: "rotate(-12deg)",
            }}
          >
            <span>ОБЖАРЕНО</span>
            <span>ВО ВТОРНИК</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Dela", data: cyr, weight: 400, style: "normal" },
        { name: "Dela", data: lat, weight: 400, style: "normal" },
      ],
    },
  );
}
