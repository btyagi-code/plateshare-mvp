/* PlateShare MVP: a single-page app with no build step. State lives in localStorage. */
(() => {
  // Fill these in to show the team's contact details and Google Form on the site.
  const CONFIG = {
    email: "",                       // e.g. "plateshare.umass@gmail.com"
    formUrl: "https://forms.gle/uoQJmcRAT4HT1Xc89", // Google Form for feedback
    formEmbed: "https://docs.google.com/forms/d/e/1FAIpQLSfTlWvDhqEeniwmg7glnOqzfiiTCjw18j4PS5W6VoUrGx6WBA/viewform?embedded=true",
    socials: { Instagram: "", LinkedIn: "" },
    diningEdge: {
      title: "We start inside UMass Dining",
      text: "Julia is our contact at UMass Dining, which already supports food recovery on campus, and Food Recovery Network told us Franklin is the dining hall most open to donating. Starting where the door is already open, with a dining team that wants this, is something an outside app can't copy.",
    },
  };

  // Franklin goes first: it's the pilot location (Worksheet 5: most receptive dining hall per Food Recovery Network).
  const LOCATIONS = ["Franklin Dining Commons", "Worcester Dining Commons", "Hampshire Dining Commons", "Berkshire Dining Commons", "Campus event (club leftovers)"];
  const PILOT = LOCATIONS[0];
  const DIET = ["Vegetarian", "Vegan", "Halal", "Gluten-free", "Dairy-free", "Contains nuts"];
  const ORGS = ["UMass Food Pantry", "Amherst Survival Center", "Craig's Place Shelter", "Food Justice Club"];
  const UNITS = ["trays", "servings", "pieces", "dozen", "gallons", "lbs"];
  const LBS = { trays: 8, servings: 0.75, pieces: 0.15, dozen: 1.5, gallons: 8.5, lbs: 1, platters: 6, cups: 0.4 }; // rough, for the demo

  // Kitchens date food with colored "day dot" stickers. These colors are for this demo.
  const DAY = [["Sun", "#3a3a3a"], ["Mon", "#2f5fae"], ["Tue", "#b58a00"], ["Wed", "#b3261e"], ["Thu", "#6b4a2b"], ["Fri", "#23704a"], ["Sat", "#d0631b"]];

  // Targets: Worksheet 3 (assumptions) and Worksheet 5 (milestones).
  const T = { claim: { good: 60, bad: 30 }, onTime: { good: 90, bad: 50 }, postSec: { good: 120, bad: 300 }, weekly: { good: 3 } };

  const KEY = "plateshare:v1";
  const now = () => Date.now();
  const H = 3600e3, M = 60e3;
  let S = load();

  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.donations) return s; } catch {}
    return seed();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }

  function seed() {
    const t = now();
    const d = o => ({ id: Math.random().toString(36).slice(2, 9), notes: "", postSeconds: 90, ...o });
    return {
      feedback: [], subscribers: [],
      donations: [
        d({ location: PILOT, items: [{ name: "Vegetable lo mein", qty: 6, unit: "trays", tags: ["Vegetarian", "Dairy-free"] }, { name: "Spring rolls", qty: 40, unit: "pieces", tags: ["Vegan"] }],
            postedAt: t - 25 * M, readyAt: t - 10 * M, expiresAt: t + 95 * M, status: "available", postSeconds: 74, notes: "Loading dock, ring the bell by the back door" }),
        d({ location: PILOT, items: [{ name: "Halal chicken and rice", qty: 4, unit: "trays", tags: ["Halal", "Gluten-free"] }],
            postedAt: t - 50 * M, readyAt: t - 30 * M, expiresAt: t + 40 * M, status: "reserved", reservedBy: ORGS[0], reservedAt: t - 20 * M, postSeconds: 102 }),
        d({ location: LOCATIONS[4], items: [{ name: "Cheese pizza", qty: 5, unit: "trays", tags: ["Vegetarian"] }, { name: "Fruit cups", qty: 25, unit: "cups", tags: ["Vegan", "Gluten-free"] }],
            postedAt: t - 40 * M, readyAt: t - 30 * M, expiresAt: t + 2.5 * H, status: "available", postSeconds: 66, notes: "Campus Center room 903, Food Justice Club meeting" }),
        d({ location: PILOT, items: [{ name: "Pasta primavera", qty: 5, unit: "trays", tags: ["Vegetarian"] }],
            postedAt: t - 26 * H, readyAt: t - 26 * H, expiresAt: t - 24 * H, status: "picked_up", reservedBy: ORGS[1], reservedAt: t - 25.5 * H, pickedUpAt: t - 24.5 * H, volunteer: "Julia", postSeconds: 88 }),
        d({ location: PILOT, items: [{ name: "Black bean soup", qty: 3, unit: "gallons", tags: ["Vegan", "Gluten-free"] }],
            postedAt: t - 50 * H, readyAt: t - 50 * H, expiresAt: t - 48 * H, status: "picked_up", reservedBy: ORGS[2], reservedAt: t - 49.5 * H, pickedUpAt: t - 48.5 * H, volunteer: "Taha", postSeconds: 131 }),
        d({ location: LOCATIONS[1], items: [{ name: "Sandwich platters", qty: 2, unit: "platters", tags: [] }],
            postedAt: t - 74 * H, readyAt: t - 74 * H, expiresAt: t - 72 * H, status: "expired", postSeconds: 205 }),
        d({ location: PILOT, items: [{ name: "Roasted vegetables", qty: 4, unit: "trays", tags: ["Vegan", "Gluten-free"] }],
            postedAt: t - 98 * H, readyAt: t - 98 * H, expiresAt: t - 96 * H, status: "picked_up", reservedBy: ORGS[3], reservedAt: t - 97 * H, pickedUpAt: t - 95.5 * H, volunteer: "Harini", postSeconds: 79 }),
      ],
    };
  }

  function tick() {
    let changed = false;
    for (const d of S.donations) {
      if ((d.status === "available" || d.status === "reserved") && now() > d.expiresAt) {
        d.status = d.status === "reserved" ? "missed" : "expired"; changed = true;
      }
    }
    if (changed) save();
  }

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtTime = ms => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const fmtDay = ms => new Date(ms).toLocaleDateString([], { weekday: "long" });
  const pounds = d => d.items.reduce((n, i) => n + i.qty * (LBS[i.unit] ?? 1), 0);
  const lb = n => `${Math.round(n).toLocaleString()} lb`;
  function left(ms) {
    const m = Math.round((ms - now()) / M);
    if (m <= 0) return "Window closed";
    return m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min left` : `${m} min left`;
  }
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2600); }
  const STATE = { available: "Up for grabs", reserved: "Reserved", picked_up: "Picked up", expired: "Expired, nobody reserved it", missed: "Reserved, but missed the pickup" };

  // ---------- the label ----------
  function label(d, actions = "") {
    const [dayName, dayColor] = DAY[new Date(d.postedAt).getDay()];
    const open = d.status === "available" || d.status === "reserved";
    const tags = [...new Set(d.items.flatMap(i => i.tags))];
    const who = d.status === "reserved" ? ` for ${esc(d.reservedBy)}` : d.status === "picked_up" ? ` by ${esc(d.volunteer || d.reservedBy)}` : "";
    return `<article class="label-card">
      <div class="tape">
        <span class="daydot" style="background:${dayColor}" title="Posted ${dayName}">${dayName}</span>
        <div class="food">${d.items.map(i => `<span>${esc(i.qty)} ${esc(i.unit)} ${esc(i.name)}</span>`).join("")}</div>
      </div>
      <span class="state ${d.status}">${STATE[d.status]}${who}</span>
      <div class="where">${esc(d.location)}</div>
      <ul class="facts">
        <li>Pick up ${open ? "today" : fmtDay(d.readyAt)}, ${fmtTime(d.readyAt)} to ${fmtTime(d.expiresAt)}${open ? `. <span class="clock ${d.expiresAt - now() < 30 * M ? "soon" : ""}" data-exp="${d.expiresAt}">${left(d.expiresAt)}</span>` : ""}</li>
        ${d.notes ? `<li>${esc(d.notes)}</li>` : ""}
        ${tags.length ? `<li class="diet">${tags.map(esc).join(", ")}</li>` : ""}
      </ul>
      ${actions}
    </article>`;
  }

  // ---------- router ----------
  const routes = { "": landing, staff, browse, volunteer, impact, feedback, "join-dining": () => join("dining"), "join-org": () => join("org") };
  const SECTIONS = ["how", "different", "safety", "model", "about", "give-feedback"];
  function render() {
    tick();
    const path = location.hash.replace(/^#/, "");
    const section = SECTIONS.includes(path);
    const page = section ? landing : routes[path] || landing;
    document.body.classList.toggle("home", page === landing);
    document.body.classList.toggle("site", page === landing || path.startsWith("join-"));
    page();
    if (page === landing) addTilt();
    document.querySelectorAll("#nav a").forEach(a => {
      const on = path && a.getAttribute("href") === "#" + path;
      a.classList.toggle("on", !!on);
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    if (section) { const el = document.getElementById(path); el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); el.scrollIntoView(); }
    else { window.scrollTo(0, 0); $("#view").focus({ preventScroll: true }); }
  }
  window.addEventListener("hashchange", render);
  $("#reset").onclick = e => {
    const b = e.target;
    if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = "Tap again to reset"; setTimeout(() => { delete b.dataset.armed; b.textContent = "Reset demo"; }, 3000); return; }
    delete b.dataset.armed; b.textContent = "Reset demo"; S = seed(); save(); render(); toast("Demo data reset");
  };
  setInterval(() => document.querySelectorAll("[data-exp]").forEach(el => {
    el.textContent = left(+el.dataset.exp); el.classList.toggle("soon", +el.dataset.exp - now() < 30 * M);
  }), 30e3);

  // ---------- landing ----------
  const TEAM = [
    ["Rahim Mian", "Head of Partnerships", "Computer Science", "Leads our work with Food Recovery Network."],
    ["Julia Zimmerman", "Head of Dining Relations", "Computer Science", "Our contact with UMass Dining; leads testing and metrics."],
    ["Bhawna Tyagi", "Head of Operations", "Computer Science", "Dining hall outreach and the food-safety protocol."],
    ["Harini Thatigutla", "Head of Community Research", "Informatics", "Researches what shelters and pantries need."],
    ["Taha Kiani", "Head of Product", "Computer Science", "Designed the Figma prototype and leads app design."],
  ];
  function contactLinks() {
    const links = [];
    if (CONFIG.email) links.push(`<a class="btn" href="mailto:${esc(CONFIG.email)}">Email ${esc(CONFIG.email)}</a>`);
    for (const [name, url] of Object.entries(CONFIG.socials)) if (url) links.push(`<a class="btn quiet" href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`);
    return links.length ? links.join("") : `<span class="soon">Team email and social links coming soon.</span>`;
  }
  // Google Forms can be shown inside the page on the GitHub Pages site. The Claude preview blocks other
  // sites from loading inside it, so there the form opens in a new tab instead.
  const canEmbed = /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) || location.protocol === "file:";
  function formBlock() {
    if (CONFIG.formEmbed && canEmbed)
      return `<div class="form-card"><iframe src="${esc(CONFIG.formEmbed)}" title="PlateShare feedback form" loading="lazy">Loading the feedback form…</iframe></div>`;
    if (CONFIG.formUrl)
      return `<div class="form-card form-link"><p>Five short questions about PlateShare.</p><a class="btn" href="${esc(CONFIG.formUrl)}" target="_blank" rel="noopener">Give feedback</a><p class="small">${esc(CONFIG.formUrl)}</p></div>`;
    return `<div class="form-card form-link"><a class="btn" href="#feedback">Give feedback</a></div>`;
  }
  function landing() {
    const avail = S.donations.filter(d => d.status === "available").sort((a, b) => a.expiresAt - b.expiresAt);
    const live = avail.length, first = avail[0];
    $("#view").innerHTML = `
      <section class="hero">
        <div class="wrap">
          <div class="stage" aria-hidden="false">
            <div class="bob"><div class="plate3d" id="plate3d">
              <span class="plate-shadow" aria-hidden="true"></span>
              <img src="assets/logo.webp" width="530" height="518" alt="PlateShare logo: four hands of different skin tones holding one plate, with Plate Share written on the rim">
              ${first ? `<div class="float-label f1" aria-hidden="true"><span class="fl-food">${esc(first.items[0].qty)} ${esc(first.items[0].unit)} ${esc(first.items[0].name)}</span><span class="fl-meta">${esc(first.location.replace(" Dining Commons", ""))}, ${left(first.expiresAt)}</span></div>` : ""}
              <div class="float-label f2" aria-hidden="true">Reserved for ${esc(ORGS[0])}</div>
            </div></div>
          </div>
          <div>
            <h1>Full plates. Less waste.</h1>
            <p class="lede">When a UMass dining hall has food left at the end of a shift, staff post it on PlateShare. A campus pantry, shelter or student organization reserves it for the people they serve, and a volunteer picks it up.</p>
            <div class="btns">
              <a class="btn" href="#join-dining">Sign up as a dining hall</a>
              <a class="btn quiet" href="#join-org">Sign up as an organization</a>
            </div>
            <a class="demo-link" href="#staff">Or try the clickable demo</a>
            <p class="pilot-note">Free for everyone. Piloting at Franklin Dining Commons.</p>
          </div>
        </div>
      </section>

      <section class="sec" id="how">
        <div class="wrap">
          <h2>How PlateShare works</h2>
          <p class="lede">Four steps, from the dining hall to an organization's door. Each one opens in the demo.</p>
          <ol class="steps" data-tilt-group>
            <li><span class="who-tag">Dining staff</span><h3>Post surplus food</h3>
              <p>List what's left, how much, allergens and dietary tags, and a pickup window. It takes about two minutes.</p>
              <a href="#staff">Try posting</a></li>
            <li><span class="who-tag">Organizations</span><h3>Reserve it</h3>
              <p>Pantries, shelters and student organizations filter by diet and reserve food for the people they serve.</p>
              <a href="#browse">Try reserving${live ? ` (${live} up now)` : ""}</a></li>
            <li><span class="who-tag">Volunteers</span><h3>Pick it up</h3>
              <p>A volunteer collects the food inside the window and marks it delivered, so the organization knows it's coming.</p>
              <a href="#volunteer">See pickups</a></li>
            <li><span class="who-tag">Everyone</span><h3>Track every pickup</h3>
              <p>Each pickup is logged with its status and time, and adds to the pounds of food kept out of the trash.</p>
              <a href="#impact">See the impact</a></li>
          </ol>
        </div>
      </section>

      <section class="sec white" id="different">
        <div class="wrap">
          <h2>How we're different from Food Recovery Network</h2>
          <p class="lede">We met with Food Recovery Network (FRN), and we see PlateShare as working alongside them, not against them.</p>
          <div class="diff">
            <div class="them"><h3>What FRN does today</h3><ul>
              <li>Recovers surplus from Franklin Dining Commons on a weekly schedule during the semester</li>
              <li>Runs set recovery shifts with a volunteer crew</li>
              <li>Food that's left over between runs can still be thrown out</li></ul></div>
            <div class="us"><h3>What PlateShare adds</h3><ul>
              <li>Staff post food the moment it's left over, after any shift</li>
              <li>Organizations reserve specific items, with allergens listed</li>
              <li>Covers dining commons and campus events, not just set runs</li>
              <li>FRN volunteers can pick up PlateShare runs too</li></ul></div>
          </div>
          <div class="vs-wrap"><table class="vs">
            <thead><tr><th></th><th>PlateShare</th><th>Food Recovery Network</th><th>Too Good To Go</th><th>Campus pantry</th></tr></thead>
            <tbody>
              <tr><td>How it works</td><td>Posted the moment it's left</td><td>Scheduled runs</td><td>Sells surplus bags</td><td>Grocery shelves</td></tr>
              <tr><td>Cost</td><td>Free</td><td>Free</td><td>Discounted price</td><td>Free</td></tr>
              <tr><td>Fresh, cooked meals</td><td>Yes, same day</td><td>Yes, on run days</td><td>Yes</td><td>Mostly groceries</td></tr>
              <tr><td>Our relationship</td><td>Works with both partners</td><td>Partner, not rival</td><td>Different market</td><td>Partner</td></tr>
            </tbody>
          </table></div>
          <div class="edge">
            <span class="tape-tag">Our edge</span>
            <div><h3>${esc(CONFIG.diningEdge.title)}</h3><p>${esc(CONFIG.diningEdge.text)}</p></div>
          </div>
        </div>
      </section>

      <section class="sec" id="safety">
        <div class="wrap">
          <h2>Keeping food safe after it leaves the dining hall</h2>
          <p class="lede">Technology in the public interest means building for the people who eat this food, not just the people who post it. Here's how food stays safe at every hand-off.</p>
          <ol class="chain">
            <li><span class="stage">At the dining hall</span><p><b>Only food UMass Dining's own food-safety rules allow is posted.</b> Staff list every item with its allergens and the time it was posted, and keep it hot or cold until pickup.</p></li>
            <li><span class="stage">The pickup window</span><p><b>Every listing has a set window, 2 hours by default, and closes on its own when it ends.</b> That keeps food within the USDA guideline of no more than two hours out of temperature control for perishable food.</p></li>
            <li><span class="stage">On the way</span><p><b>Volunteers complete food-handler training before their first run</b> and carry food in insulated carriers, keeping hot food hot and cold food cold.</p></li>
            <li><span class="stage">At the hand-off</span><p><b>The organization checks the food when it arrives and confirms the pickup.</b> Every step is time-stamped, so if there's ever a problem we can trace which batch, when, and who handled it.</p></li>
            <li><span class="stage">Legal protection</span><p><b>Donations follow the federal Bill Emerson Good Samaritan Food Donation Act,</b> which protects people who donate food in good faith.</p></li>
          </ol>
          <div class="pit">
            <div><h3>Free for everyone</h3><p>No fees for dining halls or organizations, and the food is always free.</p></div>
            <div><h3>Accessible</h3><p>Built to the WCAG 2.1 AA accessibility standard: screen readers, keyboard use, strong contrast, and allergens written in text, not just icons.</p></div>
            <div><h3>Private</h3><p>We collect only what a pickup needs and nothing about the people receiving food. We never sell data.</p></div>
          </div>
        </div>
      </section>

      <section class="sec white" id="model">
        <div class="wrap">
          <h2>How PlateShare covers its costs while the food stays free</h2>
          <div class="model">
            <div>
              <p class="free">$0</p>
              <p>for dining halls, organizations and the people they serve. PlateShare is a student-run nonprofit, so we aim to cover our costs and keep a small reserve, not to make a profit.</p>
              <p>Volunteers aren't paid and hosting is free, so our costs are small. We cover them through:</p>
              <ul class="funders">
                <li><b>Campus fundraising events:</b> two a year, which also spread the word</li>
                <li><b>Donors and partner nonprofits</b> in the Amherst area, plus founders who choose to give</li>
                <li><b>Grants and sponsors:</b> UMass SGA student funding, Berthiaume Center pitch competitions, the UMass Student Sustainability Innovation Fund, and the MassDEP Reduce, Reuse, Repair Micro-Grant</li>
              </ul>
              <p class="soft small">If donations ever fall short, our backup is selling ad space on the website, never charging for food.</p>
            </div>
            <table class="ledger">
              <tr><th>Year 1 projection</th><th>$</th></tr>
              <tr class="sub"><th>Income</th><th></th></tr>
              <tr><td>2 campus fundraisers</td><td>500</td></tr>
              <tr><td>Donors and partner nonprofits</td><td>700</td></tr>
              <tr><td>Foundation grant</td><td>1,000</td></tr>
              <tr class="total"><td>Total income</td><td>2,200</td></tr>
              <tr class="sub"><th>Costs</th><th></th></tr>
              <tr><td>Transport, carriers and food-safety supplies</td><td>1,030</td></tr>
              <tr><td>Marketing and events</td><td>500</td></tr>
              <tr><td>Website and text alerts</td><td>150</td></tr>
              <tr class="total"><td>Total costs</td><td>1,680</td></tr>
              <tr class="keep"><td>Kept as a reserve</td><td>520</td></tr>
            </table>
          </div>
        </div>
      </section>

      <section class="sec band" id="give-feedback">
        <div class="wrap">
          <div class="band-head">
            <div><h2>Tried the demo? Tell us what you think.</h2>
              <p>It takes about two minutes. Your answers shape what we build next.</p></div>
            <div class="btns">
              ${CONFIG.formUrl ? `<a class="btn quiet" href="${esc(CONFIG.formUrl)}" target="_blank" rel="noopener">Open the form in a new tab</a>` : ""}
              <a class="btn quiet" href="#staff">Try the demo</a>
            </div>
          </div>
          ${formBlock()}
        </div>
      </section>

      <section class="sec" id="about">
        <div class="wrap">
          <h2>About us</h2>
          <p class="lede">We're five seniors at the University of Massachusetts Amherst who started PlateShare because good food gets thrown out on the same campus where students skip meals.</p>
          <div class="team">${TEAM.map(([n, r, m, d]) => `<div><span class="init" aria-hidden="true">${n[0]}</span><h3>${n}</h3>
            <div class="role">${r}</div><p>${m}, senior. ${d}</p></div>`).join("")}</div>
          <div class="contact">${contactLinks()}</div>
        </div>
      </section>`;
  }

  // ---------- 3D tilt: the plate follows the pointer; feature cards lean toward it ----------
  const canTilt = matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tilt(area, el, max) {
    if (!canTilt || !area || !el) return;
    area.addEventListener("pointermove", e => {
      const r = area.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    });
    area.addEventListener("pointerleave", () => { el.style.removeProperty("--ry"); el.style.removeProperty("--rx"); });
  }
  function addTilt() {
    tilt($(".hero"), $("#plate3d"), 22);
    document.querySelectorAll("[data-tilt-group] > li").forEach(li => tilt(li, li, 14));
  }

  // ---------- sign up ----------
  function join(kind) {
    const dining = kind === "dining";
    $("#view").innerHTML = `
      <div class="join">
        <h1>${dining ? "Sign up your dining hall" : "Sign up your organization"}</h1>
        <div class="seg" role="tablist">
          <a href="#join-dining" class="${dining ? "on" : ""}" ${dining ? 'aria-current="page"' : ""}>Dining hall</a>
          <a href="#join-org" class="${dining ? "" : "on"}" ${dining ? "" : 'aria-current="page"'}>Organization</a>
        </div>
        <p class="soft">${dining ? "We'll set up your staff accounts and walk your team through posting. It's free." : "Pantries, shelters and student organizations can reserve food for the people they serve. It's free."}</p>
        <form class="sheet" id="join">
          ${dining ? `
          <label for="j-where">Which dining commons?</label>
          <select id="j-where">${LOCATIONS.slice(0, 4).map(l => `<option>${l}</option>`).join("")}</select>
          <label for="j-name">Your name</label><input id="j-name" required autocomplete="name">
          <label for="j-role">Your role</label>
          <select id="j-role"><option>Manager</option><option>Chef or cook</option><option>Dining staff</option><option>Sustainability staff</option></select>`
          : `
          <label for="j-org">Organization name</label><input id="j-org" required placeholder="e.g. Amherst Survival Center">
          <label for="j-type">Type of organization</label>
          <select id="j-type"><option>Food pantry</option><option>Shelter</option><option>Student organization</option><option>Other nonprofit</option></select>
          <label for="j-name">Contact name</label><input id="j-name" required autocomplete="name">
          <label for="j-pick">Can your organization pick up food?</label>
          <select id="j-pick"><option>Yes, we'll pick it up</option><option>We'd need a volunteer to bring it</option><option>Either works</option></select>`}
          <label for="j-email">Email</label><input id="j-email" type="email" required autocomplete="email" placeholder="you@umass.edu">
          <div class="actionbar"><button class="btn">Sign up</button></div>
        </form>
      </div>`;
    $("#join").onsubmit = e => {
      e.preventDefault();
      const v = id => ($("#" + id) || {}).value?.trim?.() || "";
      if (!v("j-name") || (!dining && !v("j-org"))) return toast("Fill in the required fields");
      if (!$("#j-email").checkValidity()) { $("#j-email").focus(); return toast("Add a valid email"); }
      const entry = dining
        ? { kind: "Dining hall", where: v("j-where"), name: v("j-name"), role: v("j-role"), email: v("j-email") }
        : { kind: "Organization", org: v("j-org"), type: v("j-type"), name: v("j-name"), pickup: v("j-pick"), email: v("j-email") };
      (S.signups ||= []).push({ ...entry, at: now() }); save();
      const next = dining ? `<a class="btn" href="#staff">Try posting food</a>` : `<a class="btn" href="#browse">Try reserving food</a>`;
      if (CONFIG.email) {
        const body = Object.entries(entry).map(([k, x]) => `${k}: ${x}`).join("\n");
        location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("PlateShare sign-up: " + entry.kind)}&body=${encodeURIComponent(body)}`;
      }
      $("#view").innerHTML = `<div class="sheet join"><h1>You're signed up</h1>
        <p>Thanks, ${esc(entry.name)}. ${CONFIG.email ? `Send the email that just opened, or write to ${esc(CONFIG.email)}, and our team will reach out within a week.` : "During the pilot, our team reaches out to every sign-up within a week."}</p>
        <p>While you wait, see how it works:</p><div class="btns">${next}<a class="btn quiet" href="#">Back to home</a></div></div>`;
    };
  }

  // ---------- post food ----------
  function staff() {
    const startedAt = now();
    const recent = S.donations.slice().sort((a, b) => b.postedAt - a.postedAt).slice(0, 4);
    const pad = n => String(n).padStart(2, "0");
    const hhmm = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
    $("#view").innerHTML = `
      <h1>Post leftover food</h1>
      <p class="soft">Most posts take under two minutes. We time it to make sure this fits into a shift. <span class="clock" id="clock">0:00</span></p>
      <form class="sheet" id="post" novalidate>
        <label for="loc">Where is it?</label>
        <select id="loc">${LOCATIONS.map(l => `<option>${l}</option>`).join("")}</select>
        <span class="label">What's left?</span>
        <div id="items"></div>
        <button type="button" class="btn quiet" id="add-item">Add another item</button>
        <div class="pair">
          <div><label for="ready">Ready at</label><input type="time" id="ready" value="${hhmm(now())}" required></div>
          <div><label for="window">Pickup window</label><select id="window">
            <option value="60">1 hour</option><option value="120" selected>2 hours</option><option value="180">3 hours</option><option value="240">4 hours</option></select></div>
        </div>
        <label for="notes">Where to pick it up (optional)</label>
        <input id="notes" placeholder="Loading dock, ask for the shift manager">
        <p class="soft small" style="margin-top:12px">Posting confirms the food was stored following UMass Dining food-safety rules.</p>
        <div class="actionbar"><button class="btn">Post it</button></div>
      </form>
      <section class="block"><h2>Recently posted</h2><div class="labels">${recent.map(d => label(d)).join("")}</div></section>`;
    const items = $("#items");
    const addRow = () => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `<div class="line">
          <input placeholder="Item, e.g. veggie lasagna" aria-label="Item" required>
          <input type="number" inputmode="numeric" min="1" value="1" aria-label="Quantity" required>
          <select aria-label="Unit">${UNITS.map(u => `<option>${u}</option>`).join("")}</select>
          <button type="button" class="remove" aria-label="Remove item">&times;</button>
        </div>
        <div class="chips">${DIET.map(t => `<button type="button" class="chip" aria-pressed="false" data-t="${t}">${t}</button>`).join("")}</div>`;
      row.querySelectorAll(".chip").forEach(c => c.onclick = () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true"));
      row.querySelector(".remove").onclick = () => items.children.length > 1 && row.remove();
      items.appendChild(row);
      if (items.children.length > 1) row.querySelector("input").focus();
    };
    addRow();
    $("#add-item").onclick = addRow;
    const clock = setInterval(() => {
      if (!$("#clock") || !$("#post")) return clearInterval(clock);
      const s = Math.round((now() - startedAt) / 1000); $("#clock").textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
    }, 1000);
    $("#post").onsubmit = e => {
      e.preventDefault();
      const first = [...items.querySelectorAll(".line input:first-child")].find(i => !i.value.trim());
      if (first) { first.focus(); return toast("Add a name for each item, or remove the empty one"); }
      const [h, m] = $("#ready").value.split(":").map(Number);
      const ready = new Date(); ready.setHours(h, m, 0, 0);
      const d = {
        id: Math.random().toString(36).slice(2, 9), location: $("#loc").value, notes: $("#notes").value.trim(),
        items: [...items.children].map(r => ({ name: r.querySelector("input").value.trim(), qty: +r.querySelectorAll("input")[1].value || 1,
          unit: r.querySelector("select").value, tags: [...r.querySelectorAll('.chip[aria-pressed="true"]')].map(t => t.dataset.t) })),
        postedAt: now(), readyAt: ready.getTime(), expiresAt: ready.getTime() + +$("#window").value * M,
        status: "available", postSeconds: Math.round((now() - startedAt) / 1000),
      };
      S.donations.push(d); save(); clearInterval(clock);
      toast(`Posted in ${d.postSeconds} seconds. Organizations can reserve it now.`);
      staff();
    };
  }

  // ---------- find food ----------
  let filt = { loc: "", tags: [] };
  function browse() {
    const avail = S.donations.filter(d => d.status === "available")
      .filter(d => !filt.loc || d.location === filt.loc)
      .filter(d => filt.tags.every(t => d.items.some(i => i.tags.includes(t))))
      .sort((a, b) => a.expiresAt - b.expiresAt);
    $("#view").innerHTML = `
      <h1>Reserve food for your organization</h1>
      <p class="soft">Pantries, shelters and student organizations reserve food here for the people they serve. Ending soonest first.</p>
      <div class="filters sheet">
        <div><label for="org">Reserving for</label><select id="org">${ORGS.map(o => `<option ${o === S.lastOrg ? "selected" : ""}>${o}</option>`).join("")}</select></div>
        <div><label for="floc">Location</label><select id="floc"><option value="">Anywhere on campus</option>${LOCATIONS.map(l => `<option ${l === filt.loc ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="wide"><span class="label" style="margin-top:0">Only show food that is</span>
          <div class="chips" id="ftags">${DIET.filter(t => t !== "Contains nuts").map(t => `<button type="button" class="chip" aria-pressed="${filt.tags.includes(t)}" data-t="${t}">${t}</button>`).join("")}</div></div>
      </div>
      <div class="labels">${avail.map(d => label(d, `<button class="btn go" data-claim="${d.id}">Reserve for my organization</button>`)).join("")
        || `<div class="empty"><h3>Nothing matches right now</h3><p class="soft">Most food gets posted after lunch and after dinner. Try fewer filters, or check back after the next meal.</p></div>`}</div>`;
    $("#floc").onchange = e => { filt.loc = e.target.value; browse(); };
    $("#ftags").querySelectorAll(".chip").forEach(c => c.onclick = () => {
      const t = c.dataset.t; filt.tags = filt.tags.includes(t) ? filt.tags.filter(x => x !== t) : [...filt.tags, t]; browse();
    });
    document.querySelectorAll("[data-claim]").forEach(b => b.onclick = () => {
      const d = S.donations.find(x => x.id === b.dataset.claim);
      d.status = "reserved"; d.reservedBy = $("#org").value; d.reservedAt = now(); S.lastOrg = d.reservedBy; save();
      toast(`Reserved for ${d.reservedBy}. Pick it up by ${fmtTime(d.expiresAt)}.`); browse();
    });
  }

  // ---------- pickups ----------
  function volunteer() {
    const runs = S.donations.filter(d => d.status === "reserved").sort((a, b) => a.expiresAt - b.expiresAt);
    const done = S.donations.filter(d => d.status === "picked_up").sort((a, b) => b.pickedUpAt - a.pickedUpAt).slice(0, 3);
    $("#view").innerHTML = `
      <h1>Pickups waiting</h1>
      <div class="sheet" style="margin-bottom:18px;max-width:420px">
        <label for="vname">Your name</label>
        <input id="vname" value="${esc(S.lastVolunteer || "")}" placeholder="So the organization knows who's coming" autocomplete="given-name">
      </div>
      <div class="labels">${runs.map(d => label(d, `<p class="small" style="margin:0 0 10px">Bring to <b>${esc(d.reservedBy)}</b></p>
        <button class="btn" data-done="${d.id}">Mark as delivered</button>`)).join("")
        || `<div class="empty"><h3>No pickups waiting</h3><p class="soft">When an organization reserves food, it shows up here.</p></div>`}</div>
      <section class="block"><h2>Recently delivered</h2><div class="labels">${done.map(d => label(d)).join("") || `<p class="soft">None yet.</p>`}</div></section>`;
    document.querySelectorAll("[data-done]").forEach(b => b.onclick = () => {
      const name = $("#vname").value.trim();
      if (!name) { $("#vname").focus(); return toast("Add your name first"); }
      const d = S.donations.find(x => x.id === b.dataset.done);
      d.status = "picked_up"; d.pickedUpAt = now(); d.volunteer = name; S.lastVolunteer = name; save();
      toast(`Marked as delivered. ${d.reservedBy} can see it's on the way.`); volunteer();
    });
  }

  // ---------- impact ----------
  function impact() {
    const all = S.donations;
    const closed = all.filter(d => d.status !== "available");
    const claimed = all.filter(d => ["reserved", "picked_up", "missed"].includes(d.status));
    const settled = all.filter(d => ["picked_up", "missed"].includes(d.status));
    const onTime = settled.filter(d => d.status === "picked_up" && d.pickedUpAt <= d.expiresAt);
    const claimRate = closed.length ? Math.round(100 * claimed.length / closed.length) : 0;
    const onTimeRate = settled.length ? Math.round(100 * onTime.length / settled.length) : 0;
    const avgPost = all.length ? Math.round(all.reduce((n, d) => n + d.postSeconds, 0) / all.length) : 0;
    const week = all.filter(d => d.postedAt > now() - 7 * 24 * H);
    const perLoc = LOCATIONS.map(l => ({ l, n: week.filter(d => d.location === l).length }));
    const pilotWeek = perLoc[0].n;
    const rescued = all.filter(d => d.status === "picked_up").reduce((n, d) => n + pounds(d), 0);
    const wasted = all.filter(d => ["expired", "missed"].includes(d.status)).reduce((n, d) => n + pounds(d), 0);
    const pickups = all.filter(d => d.status === "picked_up").length;
    const orgs = new Set(all.filter(d => d.reservedBy).map(d => d.reservedBy));
    const repeat = [...orgs].filter(o => all.filter(d => d.reservedBy === o).length >= 2).length;

    const grade = (v, good, bad, low = false) => low ? (v <= good ? "ok" : v > bad ? "bad" : "mid") : (v >= good ? "ok" : v < bad ? "bad" : "mid");
    const words = { ok: "On track", mid: "Not sure yet", bad: "Not working" };
    const test = (claim, value, g, why, pct, target) => `
      <li><div><div class="claim">${claim}</div><span class="verdict ${g}">${words[g]}</span></div><div class="val">${value}</div>
        ${pct != null ? `<div class="meter" aria-hidden="true"><i style="width:${Math.min(100, pct)}%"></i><b style="left:${target}%"></b></div>` : ""}
        <div class="why">${why}</div></li>`;

    $("#view").innerHTML = `
      <h1>Is the pilot working?</h1>
      <p class="soft">Each line checks one thing we assumed in our MVP plan, against the target we set. The numbers come from activity in this demo.</p>
      <div class="headline-stat">${lb(rescued)}</div>
      <p>of food picked up instead of thrown out. The month 12 goal is 5,000 lb.</p>
      <div class="facts-row">
        <div><b>${pickups}</b>pickups (month 1 goal: 5)</div>
        <div><b>${orgs.size}</b>organizations reserving, ${repeat} more than once</div>
        <div><b>${lb(wasted)}</b>still wasted</div>
      </div>
      <ul class="tests">
        ${test("Organizations will reserve the food", claimRate + "%", grade(claimRate, T.claim.good, T.claim.bad),
          `Share of closed listings that an organization reserved. Target 60% with two repeat groups; under 30% means the assumption is wrong.`, claimRate, 60)}
        ${test("Pickups will happen on time", onTimeRate + "%", grade(onTimeRate, T.onTime.good, T.onTime.bad),
          `Reserved food collected inside its window. Month 4 target is 90%; under 50% means it isn't reliable.`, onTimeRate, 90)}
        ${test("Posting fits into a shift", `${Math.floor(avgPost / 60)}:${String(avgPost % 60).padStart(2, "0")}`, grade(avgPost, T.postSec.good, T.postSec.bad, true),
          `Average time staff spend on a post. Target under 2 minutes; over 5 minutes means it's too much work.`, null)}
        ${test("Franklin posts regularly", `${pilotWeek} this week`, pilotWeek >= T.weekly.good ? "ok" : pilotWeek >= 1 ? "mid" : "bad",
          `Posts from the pilot dining hall in the last 7 days. Target is at least 3.`, 100 * pilotWeek / 6, 50)}
      </ul>
      <section class="block sheet">
        <h2>Posts by location, last 7 days</h2>
        <div class="locbars">${perLoc.map(p => `<div><span>${p.l}</span><span class="bar"><i style="width:${100 * p.n / Math.max(3, ...perLoc.map(x => x.n))}%"></i></span><b>${p.n}</b></div>`).join("")}</div>
      </section>
      <section class="block sheet">
        <h2>Survey</h2>
        <p>${S.feedback.length} responses and ${S.subscribers.length} update sign-ups.${S.feedback.length ? ` Average likelihood to use PlateShare: <b>${(S.feedback.reduce((n, f) => n + +f.likely, 0) / S.feedback.length).toFixed(1)} out of 5</b>.` : ""}</p>
        <div class="btns"><button class="btn quiet" id="csv-d">Copy listings as CSV</button><button class="btn quiet" id="csv-f">Copy survey as CSV</button></div>
        <p class="soft small" style="margin-top:8px">Paste into Google Sheets or Excel.</p>
      </section>`;
    $("#csv-d").onclick = () => copyCSV("Listings", toCSV(all.map(d => ({
      id: d.id, location: d.location, items: d.items.map(i => `${i.qty} ${i.unit} ${i.name}`).join("; "), status: d.status,
      posted: new Date(d.postedAt).toISOString(), window_end: new Date(d.expiresAt).toISOString(), post_seconds: d.postSeconds,
      claimed_by: d.reservedBy || "", picked_up: d.pickedUpAt ? new Date(d.pickedUpAt).toISOString() : "", volunteer: d.volunteer || "", est_lb: Math.round(pounds(d)) }))));
    $("#csv-f").onclick = () => copyCSV("Survey", toCSV(S.feedback.map(f => ({ ...f, at: new Date(f.at).toISOString() }))));
  }
  function toCSV(rows) {
    if (!rows.length) return "no data\n";
    const cols = Object.keys(rows[0]);
    const cell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    return [cols.join(","), ...rows.map(r => cols.map(c => cell(r[c])).join(","))].join("\n");
  }
  async function copyCSV(what, text) {
    try { await navigator.clipboard.writeText(text); toast(`${what} copied. Paste into a spreadsheet.`); }
    catch { toast("This browser blocked the clipboard"); }
  }

  // ---------- survey ----------
  function feedback() {
    $("#view").innerHTML = `
      <h1>Tell us what you think</h1>
      <p class="soft">Five questions, about two minutes. Only our team sees the answers.</p>
      <form class="sheet" id="fb" style="max-width:620px">
        <label for="role">Which describes you?</label>
        <select id="role" required><option value="">Choose one</option><option>UMass Dining staff</option><option>Student</option><option>Student org leader</option>
          <option>Food pantry or shelter staff</option><option>Possible volunteer</option><option>Other</option></select>
        <span class="label">How likely are you to use PlateShare?</span>
        <div class="scale" role="radiogroup">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="likely" value="${n}">${n}</label>`).join("")}</div>
        <div class="scale-ends"><span>Not likely</span><span>Definitely</span></div>
        <label for="blocker">What would stop you?</label>
        <select id="blocker"><option>Nothing, I'd use it</option><option>Pickup times don't fit my schedule</option><option>I'm not sure the food is safe</option>
          <option>It's too far to go</option><option>Posting takes too long during a shift</option><option>I'd feel awkward taking free food</option><option>Something else</option></select>
        <label for="comments">What should we change or add? (optional)</label>
        <textarea id="comments"></textarea>
        <label for="fbemail">Email, if you'd do a 10-minute interview (optional)</label>
        <input id="fbemail" type="email" placeholder="you@umass.edu" autocomplete="email">
        <div class="actionbar"><button class="btn">Send feedback</button></div>
      </form>`;
    $("#fb").onsubmit = e => {
      e.preventDefault();
      if (!$("#role").value) { $("#role").focus(); return toast("Choose which describes you"); }
      if (!$("#fb").likely.value) { $("#fb").querySelector(".scale input").focus(); return toast("Pick a number from 1 to 5"); }
      S.feedback.push({ role: $("#role").value, likely: $("#fb").likely.value, blocker: $("#blocker").value,
        comments: $("#comments").value.trim(), email: $("#fbemail").value.trim(), at: now() });
      save();
      $("#view").innerHTML = `<div class="sheet" style="max-width:620px"><h1>Feedback sent</h1>
        <p>Thanks. Want to see how the pilot is going?</p><a class="btn" href="#impact">See the pilot numbers</a></div>`;
    };
  }

  render();
})();
