import{j as t,B as y,s as T}from"./index-BeG8u8ob.js";import{r as l,u as G}from"./vendor-D4vmTe27.js";import{S as D}from"./SubscriptionGuard-V5eW2Brx.js";import{j as P,z as M,R as v,o as O,F as L}from"./icons-1Qqhb2vx.js";import"./supabase-C9oWVvfZ.js";import"./charts-FLQwDquJ.js";async function R(r,o="modern"){return console.log("🚀 Generating complete website for:",r),console.log("🎨 Style:",o),console.log("🔑 API Key present:",!1),console.error("❌ Missing GROQ_API_KEY environment variable"),Y(r,o)}function Y(r,o){const s=r.split(" ").slice(0,4).join(" ").replace(/[^a-zA-Z0-9\s]/g,""),b={modern:{body:"bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white font-sans",nav:"bg-black/50 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50",navText:"text-purple-200 hover:text-white",card:"bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8",btn:"bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition",heading:"text-white",subtext:"text-purple-200",accent:"text-purple-400",star:"text-yellow-400",formInput:"bg-white/10 border border-white/20 text-white placeholder-purple-300",footer:"bg-black/80 text-purple-300"},elegant:{body:"bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800 font-serif",nav:"bg-white/95 backdrop-blur-md shadow-sm border-b border-amber-100 sticky top-0 z-50",navText:"text-gray-600 hover:text-amber-800",card:"bg-white shadow-xl border border-amber-200 rounded-2xl p-8",btn:"bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold transition",heading:"text-amber-900",subtext:"text-gray-600",accent:"text-amber-600",star:"text-yellow-500",formInput:"bg-white border border-amber-200 text-gray-800 placeholder-gray-400",footer:"bg-stone-900 text-stone-400"},bold:{body:"bg-black text-white font-sans",nav:"bg-black/95 border-b border-pink-500/20 sticky top-0 z-50",navText:"text-pink-200 hover:text-white",card:"bg-gray-900 border border-pink-500/30 rounded-xl p-8",btn:"bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-xl font-bold shadow-[0_0_20px_rgba(255,0,255,0.3)] transition",heading:"text-white",subtext:"text-pink-200",accent:"text-pink-400",star:"text-pink-400",formInput:"bg-gray-900 border border-pink-500/30 text-white placeholder-pink-300/50",footer:"bg-black text-pink-300/50"},minimal:{body:"bg-white text-gray-900 font-sans",nav:"bg-white border-b border-gray-200 sticky top-0 z-50",navText:"text-gray-500 hover:text-black",card:"bg-gray-50 border-b-2 border-gray-200 p-8",btn:"bg-black hover:bg-gray-800 text-white px-8 py-3 font-semibold transition",heading:"text-black",subtext:"text-gray-500",accent:"text-gray-700",star:"text-yellow-500",formInput:"bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400",footer:"bg-gray-100 text-gray-500"},corporate:{body:"bg-slate-50 text-slate-800 font-sans",nav:"bg-white shadow-sm border-b sticky top-0 z-50",navText:"text-slate-600 hover:text-blue-700",card:"bg-white shadow-md border-t-4 border-blue-700 rounded-lg p-8",btn:"bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold transition",heading:"text-slate-900",subtext:"text-slate-600",accent:"text-blue-700",star:"text-yellow-500",formInput:"bg-white border border-slate-300 text-slate-800 placeholder-slate-400",footer:"bg-slate-900 text-slate-400"},restaurant:{body:"bg-amber-50 text-stone-800 font-serif",nav:"bg-white/95 backdrop-blur shadow-sm sticky top-0 z-50",navText:"text-stone-600 hover:text-amber-800",card:"bg-white/90 backdrop-blur rounded-2xl shadow-lg p-8",btn:"bg-amber-700 hover:bg-amber-800 text-white px-8 py-3 rounded-full font-semibold transition",heading:"text-amber-900",subtext:"text-stone-600",accent:"text-amber-700",star:"text-yellow-500",formInput:"bg-white border border-amber-200 text-stone-800 placeholder-stone-400",footer:"bg-stone-900 text-stone-400"},ecommerce:{body:"bg-white text-gray-900 font-sans",nav:"bg-white shadow-sm border-b sticky top-0 z-50",navText:"text-gray-600 hover:text-orange-500",card:"bg-gray-50 rounded-xl p-6 border border-gray-100",btn:"bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-bold transition",heading:"text-gray-900",subtext:"text-gray-600",accent:"text-orange-500",star:"text-yellow-400",formInput:"bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400",footer:"bg-gray-900 text-gray-400"},creative:{body:"bg-white text-gray-900 font-sans",nav:"bg-white/90 backdrop-blur border-b-2 border-gray-100 sticky top-0 z-50",navText:"text-gray-600 hover:text-cyan-500",card:"rounded-2xl p-8 border-2",btn:"bg-gradient-to-r from-cyan-500 to-magenta-500 hover:from-cyan-600 hover:to-magenta-600 text-white px-8 py-3 rounded-full font-bold transition",heading:"text-gray-900",subtext:"text-gray-600",accent:"bg-gradient-to-r from-cyan-500 to-magenta-500 text-transparent bg-clip-text",star:"text-yellow-400",formInput:"bg-gray-50 border-2 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-cyan-400",footer:"bg-gray-900 text-gray-400"},startup:{body:"bg-gray-950 text-green-400 font-sans",nav:"bg-gray-950/95 border-b border-green-500/10 sticky top-0 z-50",navText:"text-green-300/70 hover:text-green-400",card:"bg-gray-900 border border-green-500/20 rounded-xl p-8 backdrop-blur",btn:"bg-green-600 hover:bg-green-700 text-black px-8 py-3 rounded-lg font-bold transition",heading:"text-green-400",subtext:"text-green-300/70",accent:"text-green-300",star:"text-green-400",formInput:"bg-gray-900 border border-green-500/20 text-green-400 placeholder-green-500/50",footer:"bg-black text-green-500/50"},luxury:{body:"bg-black text-white font-serif",nav:"bg-black/95 border-b border-yellow-600/20 sticky top-0 z-50",navText:"text-gray-400 hover:text-yellow-500",card:"border border-yellow-600/30 p-8 bg-black",btn:"bg-yellow-600 hover:bg-yellow-700 text-black px-8 py-3 font-semibold tracking-wider uppercase transition",heading:"text-yellow-500",subtext:"text-gray-400",accent:"text-yellow-500",star:"text-yellow-500",formInput:"bg-black border border-yellow-600/30 text-white placeholder-gray-600",footer:"bg-black border-t border-yellow-600/20 text-gray-500"}},e=b[o]||b.modern,c=["border-cyan-400","border-magenta-400","border-yellow-400"];return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${s}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
  <style>html{scroll-behavior:smooth}*{box-sizing:border-box}</style>
</head>
<body class="${e.body}">
  
  <!-- Navigation -->
  <nav class="${e.nav}">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <span class="text-xl font-bold ${e.heading}">${s}</span>
        <div class="hidden md:flex items-center space-x-8 text-sm font-medium">
          <a href="#home" class="${e.navText} transition">Home</a>
          <a href="#services" class="${e.navText} transition">Services</a>
          <a href="#about" class="${e.navText} transition">About</a>
          <a href="#testimonials" class="${e.navText} transition">Testimonials</a>
          <a href="#contact" class="${e.navText} transition">Contact</a>
        </div>
        <button class="md:hidden text-2xl ${e.heading}"><i class="fas fa-bars"></i></button>
      </div>
    </div>
  </nav>

  <!-- Hero -->
  <section id="home" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 text-center">
    <div class="max-w-4xl mx-auto space-y-8">
      <h1 class="text-4xl md:text-6xl lg:text-7xl font-bold ${e.heading} leading-tight">
        ${s}
      </h1>
      <p class="text-lg md:text-xl ${e.subtext} max-w-2xl mx-auto">${r}</p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <a href="#contact" class="${e.btn} text-lg">Get Started Now</a>
        <a href="#services" class="border ${e.subtext} border-current px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition text-lg">Learn More</a>
      </div>
    </div>
  </section>

  <!-- Services -->
  <section id="services" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${e.heading} mb-4">Our Services</h2>
    <p class="${e.subtext} max-w-2xl mx-auto mb-12">We provide premium ${s} solutions designed to help you succeed.</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="${e.card} ${o==="creative"?c[0]:""}">
        <div class="text-4xl mb-4 ${e.accent}"><i class="fas fa-star"></i></div>
        <h3 class="text-xl font-bold ${e.heading} mb-3">Premium Service</h3>
        <p class="${e.subtext}">High-quality ${s} solutions tailored to your specific needs and goals.</p>
      </div>
      <div class="${e.card} ${o==="creative"?c[1]:""}">
        <div class="text-4xl mb-4 ${e.accent}"><i class="fas fa-rocket"></i></div>
        <h3 class="text-xl font-bold ${e.heading} mb-3">Fast Delivery</h3>
        <p class="${e.subtext}">Quick turnaround times without compromising on quality. Results you can count on.</p>
      </div>
      <div class="${e.card} ${o==="creative"?c[2]:""}">
        <div class="text-4xl mb-4 ${e.accent}"><i class="fas fa-heart"></i></div>
        <h3 class="text-xl font-bold ${e.heading} mb-3">Dedicated Support</h3>
        <p class="${e.subtext}">Our team is here for you every step of the way with personalized assistance.</p>
      </div>
    </div>
  </section>

  <!-- About -->
  <section id="about" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${e.heading} mb-4">About ${s}</h2>
    <p class="${e.subtext} max-w-3xl mx-auto mb-12">We are passionate about delivering exceptional ${s} experiences. Our mission is to provide world-class service that exceeds expectations and drives real results for our clients.</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="text-center">
        <i class="fas fa-bullseye text-4xl ${e.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${e.heading} mb-2">Our Mission</h3>
        <p class="${e.subtext}">To empower businesses and individuals with top-tier ${s} solutions.</p>
      </div>
      <div class="text-center">
        <i class="fas fa-eye text-4xl ${e.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${e.heading} mb-2">Our Vision</h3>
        <p class="${e.subtext}">To become the leading provider of ${s} services worldwide.</p>
      </div>
      <div class="text-center">
        <i class="fas fa-gem text-4xl ${e.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${e.heading} mb-2">Our Values</h3>
        <p class="${e.subtext}">Integrity, excellence, and customer satisfaction drive everything we do.</p>
      </div>
    </div>
  </section>

  <!-- Testimonials -->
  <section id="testimonials" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${e.heading} mb-12">What Our Clients Say</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="${e.card}">
        <div class="flex justify-center mb-3">${'<i class="fas fa-star '+e.star+'"></i>'.repeat(5)}</div>
        <p class="${e.subtext} mb-4 italic">"${s} exceeded all our expectations. Their attention to detail and professionalism is unmatched."</p>
        <p class="font-bold ${e.heading}">Priya Sharma</p>
        <p class="${e.subtext} text-sm">CEO, TechVentures</p>
      </div>
      <div class="${e.card}">
        <div class="flex justify-center mb-3">${'<i class="fas fa-star '+e.star+'"></i>'.repeat(5)}</div>
        <p class="${e.subtext} mb-4 italic">"Working with ${s} was the best decision we made. Highly recommended for anyone serious about quality."</p>
        <p class="font-bold ${e.heading}">Raj Patel</p>
        <p class="${e.subtext} text-sm">Founder, GrowthLabs</p>
      </div>
      <div class="${e.card}">
        <div class="flex justify-center mb-3">${'<i class="fas fa-star '+e.star+'"></i>'.repeat(5)}</div>
        <p class="${e.subtext} mb-4 italic">"Outstanding service from start to finish. The team truly understands what clients need."</p>
        <p class="font-bold ${e.heading}">Ananya Gupta</p>
        <p class="${e.subtext} text-sm">Director, Innovate India</p>
      </div>
    </div>
  </section>

  <!-- Pricing -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${e.heading} mb-4">Pricing Plans</h2>
    <p class="${e.subtext} max-w-2xl mx-auto mb-12">Choose the perfect plan for your needs. All plans include a satisfaction guarantee.</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
      <div class="${e.card} flex flex-col">
        <h3 class="text-xl font-bold ${e.heading} mb-2">Starter</h3>
        <p class="${e.subtext} mb-4">For small projects</p>
        <p class="text-4xl font-bold ${e.heading} mb-6">₹999<span class="text-lg ${e.subtext}">/mo</span></p>
        <ul class="space-y-3 mb-8 flex-1 text-left">
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> Basic features</li>
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> 5 projects</li>
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> Email support</li>
        </ul>
        <a href="#contact" class="${e.btn} text-center w-full">Choose Plan</a>
      </div>
      <div class="${e.card} flex flex-col ring-2 ${e.accent} scale-105">
        <span class="text-sm font-bold ${e.accent} mb-2">MOST POPULAR</span>
        <h3 class="text-xl font-bold ${e.heading} mb-2">Professional</h3>
        <p class="${e.subtext} mb-4">For growing businesses</p>
        <p class="text-4xl font-bold ${e.heading} mb-6">₹2,499<span class="text-lg ${e.subtext}">/mo</span></p>
        <ul class="space-y-3 mb-8 flex-1 text-left">
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> All Starter features</li>
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> Unlimited projects</li>
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> Priority support</li>
        </ul>
        <a href="#contact" class="${e.btn} text-center w-full">Choose Plan</a>
      </div>
      <div class="${e.card} flex flex-col">
        <h3 class="text-xl font-bold ${e.heading} mb-2">Enterprise</h3>
        <p class="${e.subtext} mb-4">For large organizations</p>
        <p class="text-4xl font-bold ${e.heading} mb-6">Custom</p>
        <ul class="space-y-3 mb-8 flex-1 text-left">
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> Custom solutions</li>
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> Dedicated manager</li>
          <li class="flex items-center gap-2 ${e.subtext}"><i class="fas fa-check ${e.accent}"></i> 24/7 support</li>
        </ul>
        <a href="#contact" class="${e.btn} text-center w-full">Contact Us</a>
      </div>
    </div>
  </section>

  <!-- Contact -->
  <section id="contact" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${e.heading} mb-4">Get In Touch</h2>
    <p class="${e.subtext} max-w-2xl mx-auto mb-8">Ready to start your journey with ${s}? Contact us today.</p>
    <div class="max-w-lg mx-auto">
      <form class="space-y-4">
        <input type="text" placeholder="Your Name" class="w-full px-4 py-3 rounded-xl ${e.formInput} focus:outline-none focus:ring-2" required>
        <input type="email" placeholder="Your Email" class="w-full px-4 py-3 rounded-xl ${e.formInput} focus:outline-none focus:ring-2" required>
        <textarea rows="4" placeholder="Your Message" class="w-full px-4 py-3 rounded-xl ${e.formInput} focus:outline-none focus:ring-2 resize-none" required></textarea>
        <button type="submit" class="w-full ${e.btn} text-lg">Send Message</button>
      </form>
    </div>
  </section>

  <!-- Footer -->
  <footer class="${e.footer} py-12">
    <div class="max-w-7xl mx-auto px-4 text-center">
      <div class="flex justify-center space-x-6 mb-6 text-xl">
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-facebook-f"></i></a>
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-twitter"></i></a>
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-instagram"></i></a>
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-linkedin-in"></i></a>
      </div>
      <p>&copy; ${new Date().getFullYear()} ${s}. All rights reserved.</p>
      <p class="text-sm mt-1 opacity-75">Powered by Thinkora</p>
    </div>
  </footer>
</body>
</html>`}function K(){const[r,o]=l.useState(""),[s,b]=l.useState(""),[e,c]=l.useState(!1),[i,I]=l.useState(""),[w,$]=l.useState(!1),[d,j]=l.useState(""),[z,p]=l.useState(!1),[g,k]=l.useState("modern"),[N,x]=l.useState(""),[u,S]=l.useState(!1),F=G();function A(a){return/^[a-z0-9-]+$/.test(a)}async function C(){if(!i.trim()){x("Please describe your business first");return}if(i.trim().length<10){x("Please provide a more detailed description (at least 10 characters)");return}$(!0),x(""),p(!1),console.log("🎯 Starting AI generation..."),console.log("📝 Description:",i),console.log("🎨 Style:",g);try{const a=await R(i,g);if(console.log("📦 Received HTML length:",a==null?void 0:a.length,"chars"),!a)throw new Error("No HTML generated - received empty response");if(a.length<200&&console.warn("⚠️ Warning: Generated HTML seems short:",a.length,"chars"),!a.includes("<!DOCTYPE")&&!a.includes("<html"))throw new Error("Generated content is not valid HTML");if(j(a),p(!0),!r){const m=i.split(" ").slice(0,5).join(" ").replace(/[^a-zA-Z0-9\s]/g,"");o(m||"My Funnel")}if(!s){const m=(r||i).toLowerCase().replace(/[^a-z0-9\s-]/g,"").replace(/\s+/g,"-").substring(0,50);b(m)}console.log("✅ Generation successful!")}catch(a){console.error("❌ Generation failed:",a),x(a.message||"Failed to generate funnel. Please try again.")}$(!1)}async function E(){if(!r||!s){alert("Please enter a funnel name and slug");return}if(!A(s)){alert("Slug can only contain lowercase letters, numbers, and hyphens");return}if(!d){alert("Please generate a funnel page first using AI");return}c(!0);const{data:{user:a}}=await T.auth.getUser();if(!a){alert("Please log in"),c(!1);return}const{data:m,error:f}=await T.from("funnels").insert({title:r,slug:s,content:{html:d},user_id:a.id,published:!0}).select("id").single();f?(console.error("Save error:",f),alert("Error saving funnel: "+f.message)):(console.log("✅ Funnel saved:",m),F("/funnels")),c(!1)}const h=[{id:"modern",name:"Modern Tech",icon:"🚀",description:"Glassmorphism, purple gradients, sleek",color:"from-violet-600 to-purple-600"},{id:"elegant",name:"Elegant Luxury",icon:"✨",description:"Serif fonts, gold accents, premium feel",color:"from-amber-500 to-yellow-600"},{id:"bold",name:"Bold & Edgy",icon:"⚡",description:"Dark mode, neon pink/purple, energetic",color:"from-pink-600 to-purple-600"},{id:"minimal",name:"Clean Minimal",icon:"◻️",description:"White space, Swiss design, simple",color:"from-gray-600 to-gray-800"},{id:"corporate",name:"Corporate Pro",icon:"🏢",description:"Navy blue, professional, trustworthy",color:"from-blue-700 to-blue-900"},{id:"restaurant",name:"Restaurant/Cafe",icon:"🍽️",description:"Warm earthy tones, appetizing, cozy",color:"from-amber-600 to-orange-700"},{id:"ecommerce",name:"E-Commerce",icon:"🛍️",description:"Bright, product-focused, conversion-driven",color:"from-orange-500 to-red-500"},{id:"creative",name:"Creative Studio",icon:"🎨",description:"Bold colors, artistic, playful",color:"from-cyan-500 to-magenta-500"},{id:"startup",name:"Tech Startup",icon:"💻",description:"Dark mode, neon green, futuristic",color:"from-green-500 to-emerald-600"},{id:"luxury",name:"Black & Gold",icon:"💎",description:"Exclusive, high-end, fashion/jewelry",color:"from-yellow-600 to-amber-400"}],n=h.find(a=>a.id===g);return t.jsx(D,{feature:"ai",children:t.jsxs("div",{className:"max-w-6xl mx-auto px-4 py-8",children:[t.jsx("div",{className:"flex items-center justify-between mb-6",children:t.jsxs("div",{children:[t.jsx("h1",{className:"text-2xl font-bold text-white",children:"Create New Funnel"}),t.jsx("p",{className:"text-gray-400 text-sm mt-1",children:"Generate a complete landing page with AI"})]})}),t.jsxs("div",{className:"bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-700 p-6 mb-6",children:[t.jsxs("div",{className:"flex items-center gap-2 mb-2",children:[t.jsx(P,{className:"w-5 h-5 text-yellow-400"}),t.jsx("h2",{className:"font-semibold text-white text-lg",children:"AI Funnel Generator"})]}),t.jsx("p",{className:"text-sm text-gray-400 mb-4",children:"Describe your business in detail and AI will create a complete, multi-section landing page with navigation, hero, services, testimonials, pricing, and contact form."}),t.jsxs("div",{className:"mb-4",children:[t.jsx("label",{className:"text-sm font-medium text-gray-300 mb-2 block",children:"Choose a Design Style:"}),t.jsxs("div",{className:"md:hidden relative",children:[t.jsxs("button",{type:"button",onClick:()=>S(!u),className:"w-full flex items-center justify-between bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white",children:[t.jsxs("span",{className:"flex items-center gap-2",children:[t.jsx("span",{children:n==null?void 0:n.icon}),t.jsx("span",{children:n==null?void 0:n.name})]}),t.jsx(M,{className:`w-4 h-4 transition ${u?"rotate-180":""}`})]}),u&&t.jsx("div",{className:"absolute z-10 mt-1 w-full bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto",children:h.map(a=>t.jsxs("button",{type:"button",onClick:()=>{k(a.id),S(!1)},className:`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-700 transition ${g===a.id?"bg-gray-700 text-white":"text-gray-300"}`,children:[t.jsx("span",{className:"text-lg",children:a.icon}),t.jsxs("div",{children:[t.jsx("div",{className:"font-medium text-sm",children:a.name}),t.jsx("div",{className:"text-xs text-gray-500",children:a.description})]})]},a.id))})]}),t.jsx("div",{className:"hidden md:grid grid-cols-2 lg:grid-cols-5 gap-3",children:h.map(a=>t.jsxs("button",{type:"button",onClick:()=>k(a.id),className:`relative p-3 rounded-xl border text-left transition-all ${g===a.id?`bg-gradient-to-br ${a.color} border-transparent text-white shadow-lg scale-105`:"bg-gray-800/80 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200"}`,children:[t.jsx("span",{className:"text-2xl block mb-1",children:a.icon}),t.jsx("span",{className:"font-semibold text-sm block",children:a.name}),t.jsx("span",{className:"text-xs opacity-75 block mt-0.5",children:a.description})]},a.id))})]}),t.jsxs("div",{children:[t.jsxs("label",{className:"text-sm font-medium text-gray-300 mb-2 block",children:["Describe Your Business ",t.jsx("span",{className:"text-red-400",children:"*"})]}),t.jsx("textarea",{placeholder:"Describe your business in detail. For example: 'I run a premium wedding photography studio in Mumbai specializing in luxury destination weddings. We offer photography, videography, and custom wedding albums...'",value:i,onChange:a=>{I(a.target.value),x("")},onKeyDown:a=>{a.key==="Enter"&&a.ctrlKey&&C()},rows:4,className:"w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 text-white placeholder-gray-500 resize-none"}),t.jsx("p",{className:"text-xs text-gray-500 mt-1",children:"Be specific — include what you do, who it's for, and what makes you unique. Press Ctrl+Enter to generate."})]}),t.jsx(y,{onClick:C,disabled:w||!i.trim(),className:"mt-4 w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed",children:w?t.jsxs("span",{className:"flex items-center justify-center gap-2",children:[t.jsx(v,{className:"w-5 h-5 animate-spin"}),"Generating Your Funnel..."]}):t.jsxs("span",{className:"flex items-center justify-center gap-2",children:[t.jsx(P,{className:"w-5 h-5"}),"Generate Complete Funnel Page"]})}),N&&t.jsxs("div",{className:"mt-3 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm flex items-start gap-2",children:[t.jsx("span",{children:"⚠️"}),t.jsx("span",{children:N})]})]}),z&&d&&t.jsxs("div",{className:"mb-6 animate-in fade-in slide-in-from-bottom-4",children:[t.jsxs("div",{className:"flex items-center justify-between mb-3",children:[t.jsxs("h2",{className:"font-semibold text-white flex items-center gap-2",children:[t.jsx(O,{className:"w-5 h-5 text-purple-400"}),"Preview Your Funnel"]}),t.jsxs("span",{className:"text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full",children:["Style: ",n==null?void 0:n.name]})]}),t.jsxs("div",{className:"bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-2xl",children:[t.jsxs("div",{className:"bg-gray-800 px-4 py-2 flex items-center gap-2 border-b border-gray-700",children:[t.jsxs("div",{className:"flex gap-1.5",children:[t.jsx("div",{className:"w-3 h-3 rounded-full bg-red-500"}),t.jsx("div",{className:"w-3 h-3 rounded-full bg-yellow-500"}),t.jsx("div",{className:"w-3 h-3 rounded-full bg-green-500"})]}),t.jsx("span",{className:"text-xs text-gray-500 ml-2",children:"Preview — scroll inside to see full page"})]}),t.jsx("iframe",{srcDoc:d,className:"w-full h-[600px] border-0",title:"Funnel Preview",sandbox:"allow-same-origin allow-scripts allow-popups allow-forms"})]}),t.jsxs("div",{className:"flex flex-col sm:flex-row gap-3 mt-4",children:[t.jsx(y,{onClick:E,disabled:e,className:"flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold py-3",children:e?t.jsxs("span",{className:"flex items-center justify-center gap-2",children:[t.jsx(v,{className:"w-4 h-4 animate-spin"}),"Saving..."]}):t.jsxs("span",{className:"flex items-center justify-center gap-2",children:[t.jsx(L,{className:"w-4 h-4"}),"Save & Publish Funnel"]})}),t.jsxs(y,{variant:"outline",onClick:()=>{p(!1),j(""),x("")},className:"border-gray-600 text-gray-300 hover:bg-gray-800 flex items-center gap-2",children:[t.jsx(v,{className:"w-4 h-4"}),"Regenerate"]})]})]}),t.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[t.jsxs("div",{className:"bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 p-5",children:[t.jsxs("label",{className:"block text-sm font-medium text-gray-300 mb-1",children:["Funnel Name ",d&&t.jsx("span",{className:"text-green-400 text-xs",children:"(auto-filled)"})]}),t.jsx("input",{type:"text",value:r,onChange:a=>o(a.target.value),placeholder:"My Awesome Funnel",className:"w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-500"})]}),t.jsxs("div",{className:"bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 p-5",children:[t.jsxs("label",{className:"block text-sm font-medium text-gray-300 mb-1",children:["URL Slug ",d&&t.jsx("span",{className:"text-green-400 text-xs",children:"(auto-filled)"})]}),t.jsx("input",{type:"text",value:s,onChange:a=>b(a.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"")),placeholder:"my-funnel",className:"w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-500"}),t.jsxs("p",{className:"text-xs text-gray-500 mt-1",children:["Your funnel will be at: ",t.jsxs("span",{className:"text-purple-400",children:["/funnel/",s||"your-slug"]})]})]})]})]})})}export{K as default};
