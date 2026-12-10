import{t as e}from"./rolldown-runtime.Bi-D_2cA.mjs";import{B as t,E as n,R as r,_ as i,b as a,c as o,s,y as c}from"./react.CsaHUWJy.mjs";import{A as l,J as u,s as d}from"./framer.Dj1YyVuO.mjs";import{_ as f,y as p}from"./propUtils.BsFJT2P4.mjs";import{r as m,t as h}from"./OIjZRBmWDcIE2B6qgG1j.B5qRP0Cz.mjs";function g(){return(g=e((()=>{h()})))()}function _({type:e,url:t,html:n,zoom:r,radius:i,border:a,style:o={}}){return e===`url`&&t?/*#__PURE__*/ s(y,{url:t,zoom:r,radius:i,border:a,style:o}):e===`html`&&n?/*#__PURE__*/ s(x,{html:n,style:o}):/*#__PURE__*/ s(v,{style:o})}function v({style:e}){return/*#__PURE__*/ s(`div`,{style:{minHeight:O(e),...p,overflow:`hidden`,...e},children:/*#__PURE__*/ s(`div`,{style:j,children:`Add a URL to embed a website.`})})}function y({url:e,zoom:t,radius:n,border:r,style:a}){let o=!a.height;/^\//.test(e)||/[a-z]+:\/\//.test(e)||(e=`https://`+e);let l=m(),[u,d]=i(l?void 0:!1);if(c(()=>{if(!l)return;let t=!0;d(void 0);async function n(){let n=await fetch(`https://api.framer.com/functions/check-iframe-url?url=`+encodeURIComponent(e));if(n.status==200){let{isBlocked:e}=await n.json();t&&d(e)}else{let e=await n.text();console.error(e),d(/* @__PURE__ */ Error(`This site can’t be reached.`))}}return n().catch(e=>{console.error(e),d(e)}),()=>{t=!1}},[e]),l&&o)return/*#__PURE__*/ s(D,{message:`URL embeds do not support auto height.`,style:a});if(!e.startsWith(`https://`)&&!e.startsWith(`/`))return/*#__PURE__*/ s(D,{message:`Unsupported protocol.`,style:a});if(u===void 0)return/*#__PURE__*/ s(E,{});if(u instanceof Error)return/*#__PURE__*/ s(D,{message:u.message,style:a});if(u===!0){let t=`Can’t embed ${e} due to its content security policy.`;return/*#__PURE__*/ s(D,{message:t,style:a})}return/*#__PURE__*/ s(`iframe`,{src:e,style:{...k,...a,...r,zoom:t,borderRadius:n,transformOrigin:`top center`},loading:`lazy`,fetchPriority:l?`low`:`auto`,referrerPolicy:`no-referrer`,sandbox:b(l),allowFullScreen:!0,allow:`presentation; fullscreen; accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; clipboard-write`})}function b(e){let t=[`allow-same-origin`,`allow-scripts`];return e||t.push(`allow-downloads`,`allow-forms`,`allow-modals`,`allow-orientation-lock`,`allow-pointer-lock`,`allow-popups`,`allow-popups-to-escape-sandbox`,`allow-presentation`,`allow-storage-access-by-user-activation`,`allow-top-navigation-by-user-activation`),t.join(` `)}function x({html:e,...t}){if(e.includes(`<\/script>`)){let n=e.includes(`</spline-viewer>`),r=e.includes(`<!-- framer-direct-embed -->`);return s(n||r?C:S,{html:e,...t})}return/*#__PURE__*/ s(w,{html:e,...t})}function S({html:e,style:n}){let r=a(),[o,l]=i(0);c(()=>{let e=r.current?.contentWindow;function n(t){if(t.source!==e)return;let n=t.data;if(typeof n!=`object`||!n)return;let r=n.embedHeight;typeof r==`number`&&l(r)}return t.addEventListener(`message`,n),e?.postMessage(`getEmbedHeight`,`*`),()=>{t.removeEventListener(`message`,n)}},[]);let u=`
<html>
    <head>
        <style>
            html, body {
                margin: 0;
                padding: 0;
            }

            body {
                display: flex;
                justify-content: center;
                align-items: center;
            }

            :root {
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }

            * {
                box-sizing: border-box;
                -webkit-font-smoothing: inherit;
            }

            h1, h2, h3, h4, h5, h6, p, figure {
                margin: 0;
            }

            body, input, textarea, select, button {
                font-size: 12px;
                font-family: sans-serif;
            }
        </style>
    </head>
    <body>
        ${e}
        <script type="module">
            let height = 0

            function sendEmbedHeight() {
                window.parent.postMessage({
                    embedHeight: height
                }, "*")
            }

            const observer = new ResizeObserver((entries) => {
                if (entries.length !== 1) return
                const entry = entries[0]
                if (entry.target !== document.body) return

                height = entry.contentRect.height
                sendEmbedHeight()
            })

            observer.observe(document.body)

            window.addEventListener("message", (event) => {
                if (event.source !== window.parent) return
                if (event.data !== "getEmbedHeight") return
                sendEmbedHeight()
            })
        <\/script>
    <body>
</html>
`,d={...k,...n};return n.height||(d.height=o+`px`),/*#__PURE__*/ s(`iframe`,{ref:r,style:d,srcDoc:u})}function C({html:e,style:t}){let n=a();return c(()=>{let t=n.current;if(t)return t.innerHTML=e,T(t),()=>{t.innerHTML=``}},[e]),/*#__PURE__*/ s(`div`,{ref:n,style:{...A,...t}})}function w({html:e,style:t}){return/*#__PURE__*/ s(`div`,{style:{...A,...t},dangerouslySetInnerHTML:{__html:e}})}function T(e){if(e instanceof Element&&e.tagName===`SCRIPT`){let t=document.createElement(`script`);t.text=e.innerHTML;for(let{name:n,value:r}of e.attributes)t.setAttribute(n,r);e.parentElement.replaceChild(t,e)}else for(let t of e.childNodes)T(t)}function E(){return/*#__PURE__*/ s(`div`,{className:`framerInternalUI-componentPlaceholder`,style:{...f,overflow:`hidden`},children:/*#__PURE__*/ s(`div`,{style:j,children:`Loading…`})})}function D({message:e,style:t}){return/*#__PURE__*/ s(`div`,{className:`framerInternalUI-errorPlaceholder`,style:{minHeight:O(t),...f,overflow:`hidden`,...t},children:/*#__PURE__*/ s(`div`,{style:j,children:e})})}function O(e){if(!e.height)return 200}var k,A,j;function M(){return(M=e((()=>{r(),o(),n(),u(),g(),l(_,{type:{type:d.Enum,defaultValue:`url`,displaySegmentedControl:!0,options:[`url`,`html`],optionTitles:[`URL`,`HTML`]},url:{title:`URL`,type:d.String,description:`Some websites don’t support embedding.`,hidden(e){return e.type!==`url`}},html:{title:`HTML`,type:d.String,displayTextArea:!0,hidden(e){return e.type!==`html`}},border:{title:`Border`,type:d.Border,optional:!0,hidden(e){return e.type!==`url`}},radius:{type:d.BorderRadius,title:`Radius`,hidden(e){return e.type!==`url`}},zoom:{title:`Zoom`,defaultValue:1,type:d.Number,hidden(e){return e.type!==`url`},min:.1,max:1,step:.1,displayStepper:!0}}),k={width:`100%`,height:`100%`,border:`none`},A={width:`100%`,height:`100%`,display:`flex`,flexDirection:`column`,justifyContent:`center`,alignItems:`center`},j={textAlign:`center`,minWidth:140}})))()}export{M as n,_ as t};
//# sourceMappingURL=Embed.BCiJ1RKK.mjs.map