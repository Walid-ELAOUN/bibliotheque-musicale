"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8f3ea",
          color: "#101827",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "440px",
            width: "100%",
            background: "#fdfbf7",
            border: "1px solid rgba(16,24,39,0.12)",
            borderRadius: "18px",
            padding: "32px",
            textAlign: "center",
            boxShadow: "0 24px 60px -32px rgba(8,13,24,0.35)",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "10px",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#85652f",
              fontWeight: 700,
            }}
          >
            Bibliothèque musicale
          </p>
          <h1
            style={{
              margin: "12px 0 0",
              fontFamily: "Georgia, serif",
              fontWeight: 500,
              fontSize: "32px",
              lineHeight: 1.1,
            }}
          >
            Une erreur est survenue
          </h1>
          <p
            style={{
              margin: "10px 0 0",
              fontSize: "13px",
              lineHeight: 1.6,
              color: "#687386",
            }}
          >
            La bibliothèque n’a pas pu démarrer correctement. Rechargez la page
            ou revenez un peu plus tard.
          </p>
          {error.digest ? (
            <p
              style={{
                margin: "10px 0 0",
                fontSize: "10px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#8c96a6",
              }}
            >
              Référence : {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "22px",
              border: 0,
              borderRadius: "12px",
              background: "#12213a",
              color: "#fdfbf7",
              padding: "12px 22px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
