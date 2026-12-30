/* Circular Economy Marketplace Guide — Shared Vanilla JavaScript
 * Zero external dependencies. Equal credit: CMR School, Kundapally & Powered by Oroindia.com.
 */

(function () {
  "use strict";

  /* ---------------------------------------------------------
   * Utilities: Toast & Image Fallback
   * --------------------------------------------------------- */
  var toastTimer = null;

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function bindImageFallbacks() {
    var images = document.querySelectorAll("img");
    images.forEach(function (img) {
      img.addEventListener("error", function () {
        var parent = img.parentElement;
        if (!parent || parent.querySelector(".img-fallback")) return;
        img.style.display = "none";
        var fallback = document.createElement("div");
        fallback.className = "img-fallback";
        fallback.textContent = img.getAttribute("alt") || "Sustainability illustration";
        parent.appendChild(fallback);
      });
    });
  }

  /* ---------------------------------------------------------
   * Mobile Navigation Toggle
   * --------------------------------------------------------- */
  function initMobileMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var drawer = document.querySelector("[data-mobile-drawer]");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      drawer.classList.toggle("is-open", !expanded);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 780) {
        toggle.setAttribute("aria-expanded", "false");
        drawer.classList.remove("is-open");
      }
    });
  }

  /* ---------------------------------------------------------
   * Overview Page: Interactive Linear vs Circular Loop Diagram
   * --------------------------------------------------------- */
  var LOOP_STAGES = [
    {
      kicker: "Stage 01 of 05 · Input Strategy",
      title: "Source with second lives in mind",
      desc: "Circular marketplaces favor durable, mono-material, or modular goods whose components hold resale or refurbishment value long after first deployment.",
      lever: "Verified origin",
      retention: "80–95% mass",
    },
    {
      kicker: "Stage 02 of 05 · Product Architecture",
      title: "Design for disassembly and cleaning",
      desc: "Standardized screws, washable surfaces, replaceable batteries, and pure textiles cut turnaround time in half when products come back for grading.",
      lever: "Fast teardown",
      retention: "2–4× longer life",
    },
    {
      kicker: "Stage 03 of 05 · Marketplace Handoff",
      title: "Exchange through access or resale",
      desc: "Instead of a one-way sale, platforms coordinate rentals, deposit-backed refills, or graded peer resale so each unit earns revenue across multiple households.",
      lever: "Repeat utilization",
      retention: "60–88% take-back",
    },
    {
      kicker: "Stage 04 of 05 · Reverse Operations",
      title: "Repair, sanitize, and grade honestly",
      desc: "Returned goods are inspected against a published condition rubric, serviced with spare parts, and restored to circulation with a short service warranty.",
      lever: "Trust & grading",
      retention: "55–75% value kept",
    },
    {
      kicker: "Stage 05 of 05 · Outer Feedstock Loop",
      title: "Recover inputs when intact use ends",
      desc: "Items beyond economical repair are separated into clean spare parts, glass cullet, copper, timber, or fiber so raw materials feed right back into Stage 01.",
      lever: "Clean sorting",
      retention: "40–65% material",
    },
  ];

  function initLoopExplorer() {
    var svg = document.getElementById("main-loop-svg");
    if (!svg) return;

    var modeButtons = document.querySelectorAll("[data-loop-mode]");
    var modeCaption = document.getElementById("loop-mode-caption");
    var nodes = Array.prototype.slice.call(svg.querySelectorAll(".loop-node"));
    var panel = document.getElementById("loop-detail-panel");
    var kickerEl = document.getElementById("loop-stage-kicker");
    var titleEl = document.getElementById("loop-stage-title");
    var descEl = document.getElementById("loop-stage-desc");
    var leverEl = document.getElementById("loop-stage-lever");
    var retentionEl = document.getElementById("loop-stage-retention");
    var prevBtn = document.getElementById("loop-prev-btn");
    var nextBtn = document.getElementById("loop-next-btn");

    var currentMode = "circular";
    var currentIndex = 0;

    function updateStage(index) {
      var maxIndex = currentMode === "linear" ? 2 : LOOP_STAGES.length - 1;
      if (index < 0) index = maxIndex;
      if (index > maxIndex) index = 0;
      currentIndex = index;

      nodes.forEach(function (node) {
        var nodeIndex = Number(node.getAttribute("data-stage-index"));
        node.classList.toggle("is-selected", nodeIndex === currentIndex);
      });

      var stage = LOOP_STAGES[currentIndex];
      panel.classList.add("is-updating");
      window.setTimeout(function () {
        kickerEl.textContent = stage.kicker;
        titleEl.textContent = stage.title;
        descEl.textContent =
          currentMode === "linear" && currentIndex === 2
            ? "In a linear stream, ownership ends after checkout and most embodied material value exits toward landfill or low-value downcycling."
            : stage.desc;
        leverEl.textContent = currentMode === "linear" && currentIndex === 2 ? "Single transaction" : stage.lever;
        retentionEl.textContent = currentMode === "linear" && currentIndex === 2 ? "< 15% recovered" : stage.retention;
        panel.classList.remove("is-updating");
      }, 110);
    }

    function setMode(mode) {
      currentMode = mode;
      svg.classList.toggle("loop-mode-linear", mode === "linear");
      svg.classList.toggle("loop-mode-circular", mode === "circular");

      modeButtons.forEach(function (btn) {
        var active = btn.getAttribute("data-loop-mode") === mode;
        btn.setAttribute("aria-pressed", String(active));
        btn.classList.toggle("is-active", active);
      });

      if (modeCaption) {
        modeCaption.textContent =
          mode === "linear" ? "Linear Take-Make-Waste Stream" : "Circular Marketplace Mode";
      }

      if (mode === "linear" && currentIndex > 2) {
        updateStage(2);
      } else {
        updateStage(currentIndex);
      }
    }

    modeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMode(btn.getAttribute("data-loop-mode"));
      });
    });

    nodes.forEach(function (node) {
      function handleSelect() {
        var idx = Number(node.getAttribute("data-stage-index"));
        if (currentMode === "linear" && idx > 2) {
          setMode("circular");
        }
        updateStage(idx);
      }

      node.addEventListener("click", handleSelect);
      node.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleSelect();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          updateStage(currentIndex + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          updateStage(currentIndex - 1);
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        updateStage(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        updateStage(currentIndex + 1);
      });
    }
  }

  /* ---------------------------------------------------------
   * Models Page: Concentric Ring Map, Filtering & Blueprint Dialog
   * --------------------------------------------------------- */
  var BLUEPRINTS = {
    refurb: {
      meta: "Resale & Refurb · Middle Loop",
      title: "Certified Refurbish & Warranty Market",
      summary:
        "Buys back or collects idle lamps, tools, and small electronics, executes standardized bench restoration, and lists graded inventory with a dependable warranty.",
      preset: "refurb",
      specs: [
        ["Revenue Model", "20–35% gross resale margin plus optional repair fee"],
        ["Reverse Logistics", "Drop-off counters or prepaid padded mailers"],
        ["Primary Risk", "Bench labor exceeding resale price on low-value items"],
        ["Value Anchor", "Transparent 4-tier grading and 90-day swap guarantee"],
      ],
      steps: [
        "Restrict intake to 3–5 durable SKUs with reliable spare-part access.",
        "Publish teardown photos and exact cosmetic grading standards.",
        "Track average bench minutes per unit before expanding volume.",
      ],
    },
    refill: {
      meta: "Refill & Packaging · Inner Loop",
      title: "Deposit-Backed Refill Pantry",
      summary:
        "Eliminates single-use packets and bottles by circulating durable glass or stainless containers filled from bulk dispensers across local shops.",
      preset: "refill",
      specs: [
        ["Revenue Model", "Retail product margin supported by lower packaging spend"],
        ["Reverse Logistics", "Zero-friction return at customer's next grocery visit"],
        ["Primary Risk", "Deposit priced too low, causing jar hoarding"],
        ["Value Anchor", "Sanitized, tamper-sealed containers ready for instant swap"],
      ],
      steps: [
        "Standardize on two jar sizes so lids and crates nest efficiently.",
        "Price the refundable deposit above replacement cost to protect fleet size.",
        "Log batch wash dates with simple stamped labels or QR tags.",
      ],
    },
    surplus: {
      meta: "Material Recovery · Outer Loop",
      title: "B2B Surplus Material Exchange",
      summary:
        "Turns clean industrial offcuts—cullet glass, cotton trimmings, reclaimed timber, copper wire—into cataloged supply for nearby studios and makers.",
      preset: "packaging",
      specs: [
        ["Revenue Model", "6–12% brokerage commission or pallet listing fee"],
        ["Reverse Logistics", "Direct dock-to-dock pickup coordinated after match"],
        ["Primary Risk", "Inconsistent contamination or unreliable monthly volume"],
        ["Value Anchor", "Verified material specs, photos, weight, and moisture data"],
      ],
      steps: [
        "Audit 3 local workshops to confirm predictable recurring offcut streams.",
        "Require minimum batch weights and clear material purity photos.",
        "Offer sample boxes so small designers can test before buying pallets.",
      ],
    },
    library: {
      meta: "Access & Rental · Inner Loop",
      title: "Shared Tool & Gear Library",
      summary:
        "Pools infrequently used equipment such as drills, sewing machines, projectors, or ladders for neighborhood members on a timed reservation calendar.",
      preset: "library",
      specs: [
        ["Revenue Model", "Annual membership tiers plus minor late-return fees"],
        ["Reverse Logistics", "Scheduled counter checkout and quick function check"],
        ["Primary Risk", "Tool downtime from missing bits or unreported wear"],
        ["Value Anchor", "Instant affordability compared with buying single-use tools"],
      ],
      steps: [
        "Seed inventory with the 25 highest-request household and project tools.",
        "Attach laminated quick-check cards inside every storage case.",
        "Reserve 15% of membership income for blade sharpening and replacements.",
      ],
    },
    peer: {
      meta: "Access & Rental · Inner Loop",
      title: "Insured Peer Rental Exchange",
      summary:
        "Unlocks idle cameras, ceremony outfits, and event equipment owned by residents through verified profiles and refundable damage holds.",
      preset: "library",
      specs: [
        ["Revenue Model", "12–18% booking fee split plus optional protection plan"],
        ["Reverse Logistics", "Same-district pickup slots with timestamped handoff photos"],
        ["Primary Risk", "Trust hesitation between strangers over high-value items"],
        ["Value Anchor", "Pre-authorized deposit escrow and mutual condition checklists"],
      ],
      steps: [
        "Launch within one tight postal zone or campus network first.",
        "Mandate front/back timestamped photos at pickup and return.",
        "Start with items valued safely under your escrow cap.",
      ],
    },
    tradein: {
      meta: "Resale & Refurb · Middle Loop",
      title: "Brand Trade-In & Store Credit",
      summary:
        "Rewards returning customers with instant store credit when bringing back past-season uniforms, garments, or furniture for curated resale.",
      preset: "refurb",
      specs: [
        ["Revenue Model", "Higher repeat customer retention plus archive resale revenue"],
        ["Reverse Logistics", "In-store return bin or consolidated pickup bag"],
        ["Primary Risk", "Over-crediting items that sit unsold for months"],
        ["Value Anchor", "Lower customer acquisition cost and verified brand origin"],
      ],
      steps: [
        "Tie credit values strictly to proven secondary sell-through prices.",
        "Batch cleaning and photography weekly to keep archive overhead low.",
        "Direct worn-out garments to fiber recovery instead of rejecting them.",
      ],
    },
    packaging: {
      meta: "Refill & Packaging · Inner Loop",
      title: "Reusable Transit Crate & Mailer Pool",
      summary:
        "Replaces single-use cardboard boxes with foldable, trackable crates or padded mailers circulated continuously across regional fulfillment routes.",
      preset: "packaging",
      specs: [
        ["Revenue Model", "Per-trip lease fee priced below disposable box + tape"],
        ["Reverse Logistics", "Backhaul on delivery vans returning empty from buyers"],
        ["Primary Risk", "Lost crates when return scanning slips at receiving docks"],
        ["Value Anchor", "Uniform stacking dimensions cutting truck damage rates"],
      ],
      steps: [
        "Pilot on one closed B2B delivery loop with daily return vans.",
        "Assign simple sequential IDs and reconcile counts every Friday.",
        "Calculate exact break-even trip count before scaling crate fleet.",
      ],
    },
    parts: {
      meta: "Material Recovery · Outer Loop",
      title: "Component Harvest & Parts Exchange",
      summary:
        "Indexes working motors, hinges, glass doors, power supplies, and timber beams salvaged from retired stock to supply repair benches directly.",
      preset: "refurb",
      specs: [
        ["Revenue Model", "SKU-level parts resale with strong margin over scrap"],
        ["Reverse Logistics", "Bulk collection from deconstruction or e-waste partners"],
        ["Primary Risk", "Slow-moving warehouse stock without standardized labeling"],
        ["Value Anchor", "Hard-to-find OEM parts keeping older machinery running"],
      ],
      steps: [
        "Focus solely on fast-moving wear parts requested by local technicians.",
        "Bench-test and label voltage/dimensions before shelving every part.",
        "Bundle clear compatibility notes to minimize return shipping errors.",
      ],
    },
  };

  var RING_COPY = {
    inner: { title: "Inner Loop", sub: "Lowest energy" },
    middle: { title: "Middle Loop", sub: "Restores function" },
    outer: { title: "Outer Loop", sub: "Recovers feedstock" },
    all: { title: "All 3 Loops", sub: "Full spectrum" },
  };

  function initModelsPage() {
    var grid = document.getElementById("models-grid");
    if (!grid) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll(".model-card"));
    var filterBtns = document.querySelectorAll("[data-filter]");
    var ringGroups = document.querySelectorAll("[data-ring]");
    var ringBtns = document.querySelectorAll("[data-ring-btn]");
    var ringResetBtn = document.getElementById("ring-reset-btn");
    var coreTitle = document.getElementById("ring-core-title");
    var coreSub = document.getElementById("ring-core-sub");
    var countEl = document.getElementById("catalog-count");

    var activeCategory = "all";
    var activeRing = "all";

    function applyFilters() {
      var visible = 0;
      cards.forEach(function (card) {
        var cat = card.getAttribute("data-category");
        var ring = card.getAttribute("data-ring");
        var matchCat = activeCategory === "all" || cat === activeCategory;
        var matchRing = activeRing === "all" || ring === activeRing;
        var show = matchCat && matchRing;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) {
        countEl.textContent = "Showing " + visible + " of " + cards.length + " models";
      }
    }

    function selectRing(ring) {
      activeRing = ring;
      ringGroups.forEach(function (g) {
        if (!g.classList.contains("ring-group")) return;
        var r = g.getAttribute("data-ring");
        var isMatch = ring === "all" || r === ring;
        g.classList.toggle("is-active", r === ring);
        g.classList.toggle("is-dimmed", ring !== "all" && !isMatch);
      });
      ringBtns.forEach(function (btn) {
        var r = btn.getAttribute("data-ring-btn");
        btn.setAttribute("aria-pressed", String(r === ring));
      });
      var copy = RING_COPY[ring] || RING_COPY.all;
      if (coreTitle) coreTitle.textContent = copy.title;
      if (coreSub) coreSub.textContent = copy.sub;
      applyFilters();
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.setAttribute("aria-pressed", String(active));
          b.classList.toggle("is-active", active);
        });
        applyFilters();
      });
    });

    document.querySelectorAll("g.ring-group").forEach(function (group) {
      function handleRing() {
        var r = group.getAttribute("data-ring");
        selectRing(activeRing === r ? "all" : r);
      }
      group.addEventListener("click", handleRing);
      group.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleRing();
        }
      });
    });

    ringBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var r = btn.getAttribute("data-ring-btn");
        selectRing(activeRing === r ? "all" : r);
      });
    });

    if (ringResetBtn) {
      ringResetBtn.addEventListener("click", function () {
        activeCategory = "all";
        filterBtns.forEach(function (b) {
          var isAll = b.getAttribute("data-filter") === "all";
          b.setAttribute("aria-pressed", String(isAll));
          b.classList.toggle("is-active", isAll);
        });
        selectRing("all");
      });
    }

    // Native Accessible Dialog for Blueprint Details
    var dialog = document.getElementById("blueprint-dialog");
    var dialogMeta = document.getElementById("dialog-meta");
    var dialogTitle = document.getElementById("dialog-title");
    var dialogSummary = document.getElementById("dialog-summary");
    var dialogSpecs = document.getElementById("dialog-specs");
    var dialogSteps = document.getElementById("dialog-steps");
    var dialogCalcLink = document.getElementById("dialog-calc-link");
    var closeBtn = document.getElementById("dialog-close-btn");
    var doneBtn = document.getElementById("dialog-done-btn");
    var lastTrigger = null;

    function openBlueprint(id, trigger) {
      var data = BLUEPRINTS[id];
      if (!data || !dialog) return;
      lastTrigger = trigger || null;

      dialogMeta.textContent = data.meta;
      dialogTitle.textContent = data.title;
      dialogSummary.textContent = data.summary;
      dialogSpecs.innerHTML = "";
      data.specs.forEach(function (pair) {
        var row = document.createElement("div");
        row.className = "dl-row";
        var dt = document.createElement("dt");
        dt.textContent = pair[0];
        var dd = document.createElement("dd");
        dd.textContent = pair[1];
        row.appendChild(dt);
        row.appendChild(dd);
        dialogSpecs.appendChild(row);
      });

      dialogSteps.innerHTML = "";
      data.steps.forEach(function (stepText) {
        var li = document.createElement("li");
        li.textContent = stepText;
        dialogSteps.appendChild(li);
      });

      dialogCalcLink.href = "./calculator.html?preset=" + encodeURIComponent(data.preset);
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }

    function closeDialog() {
      if (!dialog) return;
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
      if (lastTrigger) {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll("[data-open-blueprint]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openBlueprint(btn.getAttribute("data-open-blueprint"), btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeDialog);
    if (doneBtn) doneBtn.addEventListener("click", closeDialog);
    if (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) closeDialog();
      });
    }
  }

  /* ---------------------------------------------------------
   * Calculator Page: Live Loop Economics & SVG Arc Transitions
   * --------------------------------------------------------- */
  var SECTOR_FACTORS = {
    electronics: { label: "Small Electronics & Lighting", co2PerKg: 12.0 },
    apparel: { label: "Apparel & Textiles", co2PerKg: 8.5 },
    furniture: { label: "Furniture & Timber Goods", co2PerKg: 2.9 },
    packaging: { label: "Rigid Crates & Transit Packaging", co2PerKg: 2.4 },
    glass: { label: "Glass & Pantry Vessels", co2PerKg: 1.2 },
  };

  var PRESETS = {
    refurb: {
      sector: "electronics",
      volume: 450,
      mass: 1.8,
      value: 2400,
      returnRate: 68,
      cycles: 3.5,
      turnCost: 18,
    },
    refill: {
      sector: "glass",
      volume: 1800,
      mass: 0.4,
      value: 150,
      returnRate: 84,
      cycles: 14,
      turnCost: 8,
    },
    library: {
      sector: "furniture",
      volume: 300,
      mass: 4.6,
      value: 3800,
      returnRate: 92,
      cycles: 12,
      turnCost: 6,
    },
    packaging: {
      sector: "packaging",
      volume: 3200,
      mass: 0.8,
      value: 400,
      returnRate: 88,
      cycles: 18,
      turnCost: 7,
    },
  };

  var INR_PER_USD = 84;
  var OUTER_CIRC = 2 * Math.PI * 74;
  var INNER_CIRC = 2 * Math.PI * 56;

  function initCalculator() {
    var form = document.getElementById("calc-form");
    if (!form) return;

    var sectorEl = document.getElementById("calc-sector");
    var volumeEl = document.getElementById("calc-volume");
    var massEl = document.getElementById("calc-mass");
    var valueEl = document.getElementById("calc-value");
    var returnEl = document.getElementById("calc-return");
    var cyclesEl = document.getElementById("calc-cycles");
    var turnCostEl = document.getElementById("calc-turn-cost");

    var readoutFactor = document.getElementById("readout-factor");
    var readoutVolume = document.getElementById("readout-volume");
    var readoutMass = document.getElementById("readout-mass");
    var readoutValue = document.getElementById("readout-value");
    var readoutReturn = document.getElementById("readout-return");
    var readoutCycles = document.getElementById("readout-cycles");
    var readoutTurnCost = document.getElementById("readout-turn-cost");

    var gaugeOuter = document.getElementById("gauge-circularity-arc");
    var gaugeInner = document.getElementById("gauge-value-arc");
    var gaugePct = document.getElementById("gauge-percent-text");
    var summaryTitle = document.getElementById("scenario-summary-title");
    var summaryCopy = document.getElementById("scenario-summary-copy");

    var kpiWaste = document.getElementById("kpi-waste");
    var kpiCo2 = document.getElementById("kpi-co2");
    var kpiValue = document.getElementById("kpi-value");
    var kpiUnitCost = document.getElementById("kpi-unit-cost");

    var compareLinearLabel = document.getElementById("compare-linear-label");
    var compareCircularLabel = document.getElementById("compare-circular-label");
    var compareLinearBar = document.getElementById("compare-linear-bar");
    var compareCircularBar = document.getElementById("compare-circular-bar");

    var exportBtn = document.getElementById("export-csv-btn");
    var printBtn = document.getElementById("print-brief-btn");

    var currency = "INR";
    var compareMode = "mass";
    var lastResults = {};

    function formatMoney(inrAmount, decimals) {
      var places = decimals || 0;
      var val = currency === "USD" ? inrAmount / INR_PER_USD : inrAmount;
      var symbol = currency === "USD" ? "$" : "₹";
      if (Math.abs(val) >= 1000) {
        return symbol + val.toLocaleString(currency === "USD" ? "en-US" : "en-IN", {
          maximumFractionDigits: places,
          minimumFractionDigits: places,
        });
      }
      return symbol + val.toFixed(places);
    }

    function compute() {
      var sectorKey = sectorEl.value;
      var factor = SECTOR_FACTORS[sectorKey] || SECTOR_FACTORS.electronics;
      var monthlyUnits = Number(volumeEl.value);
      var massKg = Number(massEl.value);
      var unitValueINR = Number(valueEl.value);
      var returnRate = Number(returnEl.value) / 100;
      var cycles = Number(cyclesEl.value);
      var turnCostPct = Number(turnCostEl.value) / 100;

      // Update input readouts
      readoutFactor.textContent = factor.co2PerKg.toFixed(1) + " kg CO₂e/kg";
      readoutVolume.textContent = monthlyUnits.toLocaleString() + " units";
      readoutMass.textContent = massKg.toFixed(1) + " kg";
      readoutValue.textContent = formatMoney(unitValueINR, 0);
      readoutReturn.textContent = Math.round(returnRate * 100) + "%";
      readoutCycles.textContent = cycles.toFixed(1) + "×";
      readoutTurnCost.textContent = Math.round(turnCostPct * 100) + "%";

      // Annual math
      var annualUnits = monthlyUnits * 12;
      var displacedFraction = Math.max(0, Math.min(0.95, returnRate * (1 - 1 / cycles)));
      var circularityPct = Math.round(displacedFraction * 100);

      var annualWasteKg = annualUnits * massKg * displacedFraction;
      var grossCo2Kg = annualWasteKg * factor.co2PerKg;
      var netCo2Tonnes = (grossCo2Kg * 0.94) / 1000;

      var grossValueSavedINR = annualUnits * unitValueINR * displacedFraction;
      var annualTurnCostINR = annualUnits * returnRate * unitValueINR * turnCostPct;
      var netValueRetainedINR = Math.max(0, grossValueSavedINR - annualTurnCostINR);

      var valueRetentionRatio =
        annualUnits * unitValueINR > 0
          ? Math.max(0, Math.min(1, netValueRetainedINR / (annualUnits * unitValueINR)))
          : 0;

      var linearAnnualSpendINR = annualUnits * unitValueINR;
      var circularAnnualSpendINR = linearAnnualSpendINR - netValueRetainedINR;
      var effectiveCostPerUseINR = circularAnnualSpendINR / annualUnits;

      // Animate SVG dual-ring loop gauge
      var outerOffset = OUTER_CIRC * (1 - displacedFraction);
      var innerOffset = INNER_CIRC * (1 - valueRetentionRatio);
      gaugeOuter.style.strokeDasharray = OUTER_CIRC.toFixed(2);
      gaugeOuter.style.strokeDashoffset = outerOffset.toFixed(2);
      gaugeInner.style.strokeDasharray = INNER_CIRC.toFixed(2);
      gaugeInner.style.strokeDashoffset = innerOffset.toFixed(2);
      gaugePct.textContent = circularityPct + "%";

      // Qualitative summary
      if (circularityPct >= 70) {
        summaryTitle.textContent = "High-Efficiency Closed Loop";
        summaryCopy.textContent =
          "Strong return rates and deep reuse cycles keep most virgin material demand and replacement spend out of the supply chain.";
      } else if (circularityPct >= 40) {
        summaryTitle.textContent = "Balanced Middle-Loop Potential";
        summaryCopy.textContent =
          "Solid recovery economics. Trimming turnaround cost or nudging return rate higher yields immediate margin gains.";
      } else {
        summaryTitle.textContent = "Early-Stage Return Loop";
        summaryCopy.textContent =
          "Limited recovery keeps spend close to linear. Test stronger deposit incentives or higher durability targets above.";
      }

      // KPIs
      kpiWaste.textContent = Math.round(annualWasteKg).toLocaleString() + " kg";
      kpiCo2.textContent = netCo2Tonnes.toFixed(2) + " t";
      kpiValue.textContent = formatMoney(netValueRetainedINR, 0);
      kpiUnitCost.textContent = formatMoney(effectiveCostPerUseINR, currency === "USD" ? 2 : 0);

      // Comparison bars per 1,000 uses
      if (compareMode === "mass") {
        var linearMass1k = 1000 * massKg;
        var circularMass1k = Math.max(0, linearMass1k * (1 - displacedFraction));
        compareLinearLabel.textContent = Math.round(linearMass1k).toLocaleString() + " kg";
        compareCircularLabel.textContent = Math.round(circularMass1k).toLocaleString() + " kg";
        compareLinearBar.style.transform = "scaleX(1)";
        compareCircularBar.style.transform =
          "scaleX(" + Math.max(0.04, circularMass1k / linearMass1k).toFixed(3) + ")";
      } else {
        var linearCost1k = 1000 * unitValueINR;
        var circularCost1k = 1000 * effectiveCostPerUseINR;
        var maxCost = Math.max(linearCost1k, circularCost1k, 1);
        compareLinearLabel.textContent = formatMoney(linearCost1k, 0);
        compareCircularLabel.textContent = formatMoney(circularCost1k, 0);
        compareLinearBar.style.transform = "scaleX(" + (linearCost1k / maxCost).toFixed(3) + ")";
        compareCircularBar.style.transform =
          "scaleX(" + Math.max(0.04, circularCost1k / maxCost).toFixed(3) + ")";
      }

      lastResults = {
        sector: factor.label,
        monthlyUnits: monthlyUnits,
        massKg: massKg,
        returnPct: Math.round(returnRate * 100),
        cycles: cycles,
        turnCostPct: Math.round(turnCostPct * 100),
        circularityPct: circularityPct,
        wasteDivertedKg: Math.round(annualWasteKg),
        co2AvoidedTonnes: netCo2Tonnes.toFixed(2),
        netValueRetained: formatMoney(netValueRetainedINR, 0),
        effectiveCostPerUse: formatMoney(effectiveCostPerUseINR, currency === "USD" ? 2 : 0),
      };
    }

    function applyPreset(name) {
      var p = PRESETS[name];
      if (!p) return;
      sectorEl.value = p.sector;
      volumeEl.value = String(p.volume);
      massEl.value = String(p.mass);
      valueEl.value = String(p.value);
      returnEl.value = String(p.returnRate);
      cyclesEl.value = String(p.cycles);
      turnCostEl.value = String(p.turnCost);

      document.querySelectorAll("[data-preset]").forEach(function (btn) {
        var active = btn.getAttribute("data-preset") === name;
        btn.setAttribute("aria-pressed", String(active));
        btn.classList.toggle("is-active", active);
      });
      compute();
    }

    [sectorEl, volumeEl, massEl, valueEl, returnEl, cyclesEl, turnCostEl].forEach(function (el) {
      el.addEventListener("input", compute);
      el.addEventListener("change", compute);
    });

    document.querySelectorAll("[data-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPreset(btn.getAttribute("data-preset"));
      });
    });

    document.querySelectorAll("[data-currency]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currency = btn.getAttribute("data-currency");
        document.querySelectorAll("[data-currency]").forEach(function (b) {
          var active = b === btn;
          b.setAttribute("aria-pressed", String(active));
          b.classList.toggle("is-active", active);
        });
        compute();
      });
    });

    document.querySelectorAll("[data-compare]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        compareMode = btn.getAttribute("data-compare");
        document.querySelectorAll("[data-compare]").forEach(function (b) {
          var active = b === btn;
          b.setAttribute("aria-pressed", String(active));
          b.classList.toggle("is-active", active);
        });
        compute();
      });
    });

    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var rows = [
          ["Metric", "Value"],
          ["Guide", "Circular Economy Marketplace Guide"],
          ["Credits", "CMR School, Kundapally & Powered by Oroindia.com"],
          ["Category", lastResults.sector],
          ["Monthly Units Dispatched", lastResults.monthlyUnits],
          ["Average Unit Mass (kg)", lastResults.massKg],
          ["Return Rate (%)", lastResults.returnPct],
          ["Cycles per Returned Unit", lastResults.cycles],
          ["Turnaround Cost (%)", lastResults.turnCostPct],
          ["Circularity Ratio (%)", lastResults.circularityPct],
          ["Landfill Waste Diverted (kg/yr)", lastResults.wasteDivertedKg],
          ["Estimated CO2e Avoided (t/yr)", lastResults.co2AvoidedTonnes],
          ["Net Value Retained / yr (" + currency + ")", lastResults.netValueRetained],
          ["Effective Cost per Use (" + currency + ")", lastResults.effectiveCostPerUse],
        ];
        var csv = rows
          .map(function (r) {
            return r
              .map(function (cell) {
                return '"' + String(cell).replace(/"/g, '""') + '"';
              })
              .join(",");
          })
          .join("\n");

        var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = "circular-marketplace-estimate.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast("Summary exported as CSV.");
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    // Honor optional ?preset=... query parameter from models.html
    var params = new URLSearchParams(window.location.search);
    var requestedPreset = params.get("preset");
    if (requestedPreset && PRESETS[requestedPreset]) {
      applyPreset(requestedPreset);
    } else {
      compute();
    }
  }

  /* ---------------------------------------------------------
   * About Page: Reading Progress Rail & Local Checklist
   * --------------------------------------------------------- */
  function initReadingProgress() {
    var fill = document.getElementById("reading-progress-fill");
    if (!fill) return;

    function updateProgress() {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      fill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  function initChecklist() {
    var container = document.getElementById("checklist-items");
    if (!container) return;

    var STORAGE_KEY = "ce_marketplace_guide_checklist_v1";
    var checkboxes = Array.prototype.slice.call(container.querySelectorAll("input[type='checkbox']"));
    var countEl = document.getElementById("checklist-count");
    var resetBtn = document.getElementById("checklist-reset-btn");

    function loadState() {
      try {
        return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
      } catch (err) {
        return {};
      }
    }

    function saveState(state) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        // Ignore storage quota errors gracefully
      }
    }

    function render() {
      var done = 0;
      checkboxes.forEach(function (box) {
        var li = box.closest(".checklist-item");
        if (box.checked) {
          done += 1;
          if (li) li.classList.add("is-done");
        } else if (li) {
          li.classList.remove("is-done");
        }
      });
      if (countEl) {
        countEl.textContent = done + " of " + checkboxes.length + " completed";
      }
    }

    var saved = loadState();
    checkboxes.forEach(function (box) {
      var key = box.getAttribute("data-check-id");
      if (key && saved[key]) {
        box.checked = true;
      }
      box.addEventListener("change", function () {
        var next = loadState();
        next[key] = box.checked;
        saveState(next);
        render();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        checkboxes.forEach(function (box) {
          box.checked = false;
        });
        saveState({});
        render();
        showToast("Checklist progress cleared.");
      });
    }

    render();
  }

  /* ---------------------------------------------------------
   * Boot
   * --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    bindImageFallbacks();
    initMobileMenu();
    initLoopExplorer();
    initModelsPage();
    initCalculator();
    initReadingProgress();
    initChecklist();
  });
})();
