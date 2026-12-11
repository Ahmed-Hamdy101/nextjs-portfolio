import { Html, Head, Main, NextScript } from "next/document";

const GTM_ID = "GTM-MD9KF767";
const isProduction = process.env.NODE_ENV === "production";

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                <meta name="theme-color" content="#05070b" />
                <link rel="icon" type="image/png" href="/brand/favicon-96x96.png" sizes="96x96" />
                <link rel="shortcut icon" type="image/png" href="/brand/favicon-96x96.png" />
                <link rel="apple-touch-icon" sizes="180x180" href="/brand/apple-touch-icon.png" />
                <meta name="apple-mobile-web-app-title" content="Ahmed Hamdy" />
                <link rel="manifest" href="/brand/site.webmanifest" />
                <script src="https://platform.linkedin.com/badges/js/profile.js" async defer type="text/javascript"></script>
                {isProduction && (
                    <script
                        dangerouslySetInnerHTML={{
                            __html: `
                            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                            })(window,document,'script','dataLayer','${GTM_ID}');

                            window.dataLayer = window.dataLayer || [];
                            function gtag(){dataLayer.push(arguments);}
                            gtag('js', new Date());
                            `,
                        }}
                    />
                )}
            </Head>
            <body className="antialiased bg-paper text-ink">
                {isProduction && (
                    <noscript>
                        <iframe
                            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
                            height="0"
                            width="0"
                            style={{ display: "none", visibility: "hidden" }}
                        />
                    </noscript>
                )}
                <Main />
                <NextScript />
            </body>
        </Html>
    );
}
