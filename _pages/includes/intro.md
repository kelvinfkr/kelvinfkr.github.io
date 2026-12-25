<section class="research-hero" aria-labelledby="hero-title">
  <div class="hero-copy">
    <p class="hero-eyebrow">Kairui Feng <span>冯恺睿</span></p>
    <h1 id="hero-title">Reinforcement learning<br><span>for the physical world.</span></h1>
    <p class="hero-lead">I build AI4S systems that move from scientific models and digital twins to reliable decisions on real machines.</p>
    <p class="hero-lead hero-lead-cn">让强化学习走出仿真，在真实科学与工程系统中产生可测量、可复现的效果。</p>
    <div class="hero-actions">
      <a class="hero-button hero-button--primary" href="https://scholar.google.com/citations?user=4N5hE8YAAAAJ">Google Scholar</a>
      <a class="hero-button" href="#ibr">IBR Lab ↓</a>
      <a class="hero-button" href="mailto:kelvinfkr@tongji.edu.cn">Email</a>
      <a class="hero-button" href="https://orcid.org/0000-0001-8978-2480">ORCID</a>
    </div>
  </div>
  <div class="hero-profile">
    <span class="portrait-frame"><img src="/images/ry_profile.jpeg" width="1280" height="1920" fetchpriority="high" alt="Kairui Feng"></span>
    <p><strong>Professor</strong> · Tongji University</p>
    <p class="hero-affiliation">National Key Laboratory of Autonomous Intelligent Unmanned Systems</p>
  </div>
</section>

{% include physical-gym.html %}

<section id="ibr" aria-labelledby="ibr-title">
  <div class="ibr-head">
    <h2 id="ibr-title"><a href="/IntrinsicBitsResearch/"><img src="/IntrinsicBitsResearch/IBR-Lockup.svg" alt="Intrinsic Bits Research"></a></h2>
    <a href="/IntrinsicBitsResearch/">Lab homepage · 实验室 ↗</a>
  </div>
  <div id="quantfirefly">
    <div>
      <div class="ibr-tag">MODEL SERIES　01　 /　 30B + 80B + 122B</div>
      <h3><a href="/IntrinsicBitsResearch-QuantFirefly/?lang=en">QuantFirefly <span>流萤</span></a></h3>
      <p>Six models (30B, 80B, 122B) for long documents, coding, and reasoning on a single GPU.</p>
      <p lang="zh">单卡运行 30B、80B 与 122B 量化模型（含 Muse-Glimmer-1.5-30B EXL3 4.00/4.50-eb6）。Q80 在一张 48 GB RTX 4090 上，24 路并发端到端吞吐达 <strong>588.75 tok/s</strong>。</p>
      <div class="rates" hidden>
        <div class="choices" role="group" aria-label="Compare QuantFirefly models"></div>
        <div class="reading" aria-live="polite"></div>
        <div class="meter"><i></i></div>
        <div class="protocol">RTX 4090 48 GB · 1,024 in / 256 out · incl. prefill</div>
      </div>
      <div class="ibr-links"><a href="/IntrinsicBitsResearch-QuantFirefly/?lang=zh#bench">Benchmarks ↗</a><a href="https://huggingface.co/IntrinsicBitsResearch/QuantFirefly">Q80/Q122 ↗</a><a href="https://huggingface.co/IntrinsicBitsResearch/QuantFirefly-Muse-Glimmer-1.5-30B-EXL3-4.00-eb6">Muse 4.00 ↗</a><a href="https://huggingface.co/IntrinsicBitsResearch/QuantFirefly-Muse-Glimmer-1.5-30B-EXL3-4.50-eb6">Muse 4.50 ↗</a><a href="/IntrinsicBitsResearch-QuantFirefly/report.pdf?v=1219">Report ↗</a></div>
    </div>
    <button type="button" id="ibr-film" aria-haspopup="dialog"><canvas id="ibr-film-canvas" aria-hidden="true" width="960" height="540"></canvas><span><b aria-hidden="true">▶</b> <span data-zh="播放短片">Watch film · 播放短片</span> <time datetime="PT108S">01:48</time></span></button>
<dialog id="ibr-screen" aria-label="QuantFirefly · 流萤"><div><button type="button" aria-label="Close / 关闭">×</button><iframe title="QuantFirefly · 流萤" allow="autoplay; fullscreen" allowfullscreen></iframe></div></dialog>
  </div>
  <style>
    #ibr .qf-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:22px 4%;margin-top:28px;padding-top:20px;border-top:1px solid var(--edge,#31414a)}
    #ibr .qf-results table{display:table;width:100%;margin:0;border:0;border-collapse:collapse;background:transparent;font:13px/1.45 var(--mono,monospace);font-variant-numeric:tabular-nums}
    #ibr .qf-results caption{text-align:left;padding:0 0 9px;font:600 15px/1.5 sans-serif;color:var(--paper,#dfe8ea)}
    #ibr .qf-results :is(tbody,tr){background:transparent}
    #ibr .qf-results thead{background:#162329;border:0}
    #ibr .qf-results thead th{padding:7px 0;color:#b4c5cd;border-bottom:1px solid #283940}
    #ibr .qf-results tr>:first-child{padding-left:9px}
    #ibr .qf-results tr>:last-child{padding-right:9px}
    #ibr .qf-results :is(th,td){border:0;border-bottom:1px solid #ffffff12;text-align:right;padding:5px 0;background:transparent;color:var(--quiet,#b5c3ce);font-weight:400}
    #ibr .qf-results tr>:first-child{text-align:left;font-family:sans-serif}
    #ibr .qf-results tr>:nth-child(2){color:var(--mint,#8affd7);font-weight:600}
    #ibr .qf-results small{display:block;font:12px/1.55 sans-serif;margin-top:9px;color:var(--quiet,#b5c3ce)}
  </style>
  <div class="qf-results">
    <div>
      <table>
        <caption>Reasoning · 推理准确率</caption>
        <thead><tr><th scope="col">Task</th><th scope="col">Q122T</th><th scope="col">BF16</th></tr></thead>
        <tbody>
          <tr><th scope="row">AIME</th><td>88.33%</td><td>83.33%</td></tr>
          <tr><th scope="row">GPQA</th><td>82.32%</td><td>84.85%</td></tr>
          <tr><th scope="row">MMLU-Pro</th><td>87.81%</td><td>87.91%</td></tr>
          <tr><th scope="row">LiveCodeBench</th><td>64.29%</td><td>67.03%</td></tr>
          <tr><th scope="row">Pooled</th><td>84.11%</td><td>84.66%</td></tr>
        </tbody>
      </table>
      <small>1,441 matched questions · 同题逐题计分，Q122T 答对 1,212 题，比基座少 8 题。</small>
    </div>
    <div>
      <table>
        <caption>RULER · 长上下文</caption>
        <thead><tr><th scope="col">Context</th><th scope="col">Q122</th><th scope="col">BF16</th></tr></thead>
        <tbody>
          <tr><th scope="row">128K</th><td>85.77%</td><td>86.73%</td></tr>
          <tr><th scope="row">256K</th><td>86.03%</td><td>89.10%</td></tr>
          <tr><th scope="row">512K</th><td>72.82%</td><td>81.15%</td></tr>
          <tr><th scope="row">832K</th><td>59.81%</td><td>69.62%</td></tr>
          <tr><th scope="row">1.5M</th><td>53.14%</td><td>67.31%</td></tr>
        </tbody>
      </table>
      <small>13-task mean · 13 项任务等权平均。自 512K 起，Q122 用单卡，BF16 用多卡。</small>
    </div>
    <div>
      <table>
        <caption>Muse-1.5-30B · RTX 4090 24GB</caption>
        <thead><tr><th scope="col">Metric</th><th scope="col">4.00-eb6</th><th scope="col">4.50-eb6</th></tr></thead>
        <tbody>
          <tr><th scope="row">LM Weights</th><td>13.62 GiB</td><td>15.08 GiB</td></tr>
          <tr><th scope="row">MMLU-Pro 8K</th><td>81.43%</td><td>81.29%</td></tr>
          <tr><th scope="row">LCB 16K / 32K</th><td>52.20 / 52.75%</td><td>58.79 / 52.20%</td></tr>
          <tr><th scope="row">SWE-50 / TB10</th><td>35/50 · 6/10</td><td>32/50 · 6/10</td></tr>
          <tr><th scope="row">128K DFlash-2</th><td>38.47 s · 18.79G</td><td>40.99 s · 20.09G</td></tr>
        </tbody>
      </table>
      <small>Text-only eval (6b vision untested) · 4.00 仅 4090 限额 16GB 无桌面 OFF 探测。</small>
    </div>
  </div>
</section>
<script defer src="/IntrinsicBitsResearch/film-preview.js"></script>

<section class="home-section" id="research">
  <div class="section-heading">
    <p class="section-kicker">RESEARCH PROGRAM</p>
    <h2>Prediction is only the beginning.</h2>
    <p>I am interested in the full loop: learning a scientific world model, making decisions under uncertainty, and validating those decisions in physical systems.</p>
  </div>

  <div class="research-grid">
    <article class="research-card research-card--accent">
      <span class="research-index">01</span>
      <h3>RL for AI4S</h3>
      <p>Safe, robust, and data-efficient sequential decision-making for systems governed by physical laws.</p>
      <p class="research-cn">面向物理系统的安全、鲁棒、数据高效强化学习。</p>
      <ul>
        <li>AI4S surrogate environments</li>
        <li>Sim-to-real and digital twins</li>
        <li>Climate, energy, and autonomy</li>
      </ul>
    </article>
    <article class="research-card">
      <span class="research-index">02</span>
      <h3>Efficient & principled learning</h3>
      <p>Inference acceleration, optimization, and training theory that make ambitious learning systems faster and more reliable.</p>
      <p class="research-cn">推理加速、优化算法与训练理论。</p>
      <ul>
        <li>Fast neural inference</li>
        <li>Model compression</li>
        <li>Optimization and learning theory</li>
      </ul>
    </article>
    <article class="research-card">
      <span class="research-index">03</span>
      <h3>Scientific foundation models</h3>
      <p>General-purpose AI4S models that act as learned surrogates for broad classes of ODE/PDE systems.</p>
      <p class="research-cn">面向多类科学系统的通用基础模型，以可迁移的神经代理统一逼近由 ODE/PDE 控制的复杂动力学。</p>
      <ul>
        <li>General ODE/PDE surrogates</li>
        <li>Transfer across equations and scales</li>
        <li>Differentiable simulation for control</li>
      </ul>
    </article>
  </div>

  <div class="system-loop" aria-labelledby="system-loop-title">
    <div class="system-loop__intro">
      <p class="section-kicker">CLOSED LOOP</p>
      <h3 id="system-loop-title">From equations to actions—and back.</h3>
      <p>Scientific structure becomes a fast world model; an agent turns prediction into decisions; physical observations close the learning loop.</p>
      <p class="system-loop__cn">从科学方程、世界模型到智能体决策与真机反馈，形成可验证、可持续改进的闭环。</p>
    </div>

    <div class="system-loop__diagram" role="img" aria-label="A closed loop connecting scientific models, world models, learning agents, and physical systems">
      <article class="loop-node">
        <span class="loop-node__index">01</span>
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path d="M5 30c7-19 13 13 20-6s11 12 18-6" />
          <path d="M6 39h36M10 8v32" />
        </svg>
        <strong>Scientific model</strong>
        <small>ODE · PDE · physics</small>
      </article>

      <article class="loop-node">
        <span class="loop-node__index">02</span>
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <rect x="8" y="8" width="32" height="32" rx="4" />
          <path d="M8 19h32M8 30h32M19 8v32M30 8v32" />
          <circle cx="30" cy="19" r="4" />
        </svg>
        <strong>World model</strong>
        <small>surrogate · digital twin</small>
      </article>

      <article class="loop-node">
        <span class="loop-node__index">03</span>
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <circle cx="12" cy="24" r="5" />
          <circle cx="36" cy="12" r="5" />
          <circle cx="36" cy="36" r="5" />
          <path d="M17 22l14-8M17 26l14 8" />
        </svg>
        <strong>Learning agent</strong>
        <small>RL · planning · post-training</small>
      </article>

      <article class="loop-node">
        <span class="loop-node__index">04</span>
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path d="M9 35V20l15-9 15 9v15l-15 8z" />
          <path d="M24 11v32M9 20l15 9 15-9" />
          <circle cx="24" cy="29" r="4" />
        </svg>
        <strong>Physical system</strong>
        <small>robot · energy · infrastructure</small>
      </article>
    </div>

    <div class="system-loop__feedback">
      <span>REAL-WORLD FEEDBACK</span>
      <p>Measurements, failures, and interventions update both the model and the agent.</p>
    </div>
  </div>
</section>

<section class="home-section about-grid" id="about">
  <div class="section-heading">
    <p class="section-kicker">ABOUT</p>
    <h2>Science, decisions, deployment.</h2>
  </div>
  <div class="about-copy bilingual-about">
    <div class="language-block">
      <p>I am a Professor at Tongji University and a full-time mentor at Shanghai Innovation Institute. At <a href="https://srias.tongji.edu.cn/main.htm">the National Key Laboratory of Autonomous Intelligent Unmanned Systems</a>, I collaborate with <a href="https://robot.tongji.edu.cn">Prof. Bin He (何斌)</a>. My research centers on reinforcement learning and AI for Science, spanning world models, language-model agents, agent post-training, and self-improvement. I study decision-making and control across simulated environments, autonomous systems, and real physical systems, with the long-term goal of closing the loop from scientific models and digital twins to real-world deployment.</p>

      <p>I received engineering and mathematics degrees from Tsinghua University, and a Ph.D. in Engineering from Princeton University under <a href="https://cee.princeton.edu/people/ning-lin">Prof. Ning Lin</a>. I subsequently conducted postdoctoral research at Princeton and was a STEP Research Fellow with <a href="https://scholar.princeton.edu/oppenheimer">Prof. Michael Oppenheimer</a> at C-PREE and SPIA.</p>
    </div>

    <div class="language-block language-block--cn">
      <p>我现任同济大学教授、上海创智学院全时导师。在同济大学<a href="https://srias.tongji.edu.cn/main.htm">自主智能无人系统全国重点实验室</a>，我与<a href="https://robot.tongji.edu.cn">何斌教授</a>合作。我的研究聚焦强化学习与 AI4S，涵盖世界模型、语言模型智能体、智能体后训练与自我改进，并探索其在仿真环境、自主系统和真实物理系统中的决策与控制。长期目标是打通从科学模型、数字孪生到真机部署的闭环。</p>

      <p>我在清华大学获得工学学位和数学第二学士学位，在普林斯顿大学获得工程学博士学位，导师为 <a href="https://cee.princeton.edu/people/ning-lin">Ning Lin 教授</a>。此后，我继续在普林斯顿大学开展博士后研究，并在 C-PREE 和 SPIA 担任 STEP 研究员，合作导师为 <a href="https://scholar.princeton.edu/oppenheimer">Michael Oppenheimer 教授</a>。</p>
    </div>
  </div>
</section>

<section class="home-section industry-section" id="industry">
  <div class="section-heading">
    <p class="section-kicker">INDUSTRY & DEPLOYMENT</p>
    <h2>Research tested at industrial scale.</h2>
    <p>Beyond papers, I work with industrial partners to turn learning and optimization methods into measurable operational gains.</p>
  </div>
  <div class="industry-panel">
    <div class="industry-copy">
      <p>My industrial collaborations include <strong>Baosteel</strong>, <strong>COMAC</strong>, <strong>PetroChina</strong>, and <strong>CSG Smart Science & Technology (科大智能)</strong>. Projects span intelligent combustion, electrolytic-process optimization, integrated electricity–combustion–renewable energy management, and charging-infrastructure planning.</p>
      <p>我与宝钢、中国商飞、中石油、科大智能等企业开展产业合作，方向涵盖智能燃烧、电解过程智能优化、电力—燃烧—新能源一体化能源管理，以及城市充电设施规划。</p>
    </div>
    <div class="industry-evidence">
      <div><strong>≈100</strong><span>steel plants<br>钢铁企业落地</span></div>
      <div><strong>3–5%</strong><span>average reduction<br>平均节能减排</span></div>
      <div><strong>RMB 100M+</strong><span>economic value<br>经济效益</span></div>
      <div><strong>6</strong><span>national patents<br>国家专利</span></div>
    </div>
    <p class="industry-note">The intelligent-combustion technology has generated over RMB 100 million in economic value. Related work received a MIIT Outstanding Industrial Internet APP Solution distinction and a Shanghai Science and Technology Progress Award (Second Prize). / 智能燃烧技术累计产生上亿元经济效益，相关成果获工信部工业互联网 APP 优秀解决方案及上海市科技进步二等奖。</p>
  </div>
</section>
