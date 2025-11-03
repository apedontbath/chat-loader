(async function(){
  // Get the client ID from the script tag
  const clientId = document.currentScript.dataset.clientId;

  // 1️⃣ — Ask your server whether the client is active
  const checkUrl = `https://yourapi.com/check-subscription?client=${encodeURIComponent(clientId)}`;

  try {
    const response = await fetch(checkUrl);
    const data = await response.json();

    // 2️⃣ — If client inactive, show a small message and stop loading Chatbase
    if (!data.active) {
      console.warn("Chatbot disabled or inactive for client:", clientId);
      const msg = document.createElement('div');
      msg.style.cssText = `
        position:fixed;
        bottom:20px;
        right:20px;
        background:#fff;
        border:1px solid #ddd;
        border-radius:10px;
        padding:14px 18px;
        box-shadow:0 4px 12px rgba(0,0,0,0.12);
        font-family:sans-serif;
        font-size:14px;
        color:#333;
      `;
      msg.innerHTML = `
        💬 Chatbot currently disabled.
        <a href="https://yourbillingpage.com" style="color:#ff6600;text-decoration:none;font-weight:bold;">Renew subscription</a>
      `;
      document.body.appendChild(msg);
      return;
    }

    // 3️⃣ — If active, dynamically load Chatbase embed
    const s = document.createElement('script');
    s.innerHTML = `
      (function(){
        if(!window.chatbase||window.chatbase("getState")!=="initialized"){
          window.chatbase=(...arguments)=>{
            if(!window.chatbase.q){window.chatbase.q=[]}
            window.chatbase.q.push(arguments)
          };
          window.chatbase=new Proxy(window.chatbase,{
            get(target,prop){
              if(prop==="q"){return target.q}
              return(...args)=>target(prop,...args)
            }
          })
        }
        const onLoad=function(){
          const script=document.createElement("script");
          script.src="https://www.chatbase.co/embed.min.js";
          script.id="${data.chatbotId}"; // ✅ chatbot ID from your server
          script.domain="www.chatbase.co";
          document.body.appendChild(script);
        };
        if(document.readyState==="complete"){onLoad()}
        else{window.addEventListener("load",onLoad)}
      })();
    `;
    document.body.appendChild(s);

  } catch (err) {
    console.error("Error checking subscription:", err);
  }
})();
