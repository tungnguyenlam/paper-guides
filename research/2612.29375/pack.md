# Research pack: 2612.29375 — WAMology: What Matters in World Action Modeling

> Written by the Operator (Qwen4). The Writer may use ONLY the numbers below.
> Every row needs a source and a location. Unfindable → `UNVERIFIED` (never guess).
> Primary source: LaTeX source from `https://arxiv.org/e-print/2612.29375` (v1), unpacked under `src/tex/`.

## 1. Paper
- Title: WAMology: What Matters in World Action Modeling
- Authors: Elie Aljalbout, Moritz Reuss, Alperen Degirmenci, Jenai Xuning Yang, Yashraj Narang, Fabio Ramos (NVIDIA — tech-report class file `nvidiatechreport.cls`)
- arXiv: https://arxiv.org/abs/2612.29375 · version: v1 · submitted: 2026-12-17
- Venue: NVIDIA tech report (no formal venue stated)
- Code / weights / project page: project page https://research.nvidia.com/labs/srl/projects/wamology/ (`main_tech_report.tex:132`); code+models "We will release our code and trained models" (intro contributions list) — release status at reading time: UNVERIFIED (not yet linked)
- Sources read: LaTeX source (`sections/introv2.tex`, `preliminaries.tex`, `methods.tex`, `experimental_setup.tex`, `related.tex`, `conclusion.tex`, `appendix.tex`, `tables/experiments/*`, `tables/appendix/robodojo.tex`), arXiv abs page

## 2. One-paragraph summary (from abstract + conclusion)
WAMs (world action models) jointly predict future video and actions, usually initialized from pretrained video models, to become generalist robot policies. Because WAM training is expensive, design choices are inherited from prior work rather than tested. This paper runs the largest controlled WAM study so far: over 200 trained policies and over 3 million closed-loop evaluation rollouts across LIBERO-based suites, RoboDojo, RoboLab and MolmoSpaces, varying one design axis at a time from a shared reference configuration. Findings: the three defining WAM components (video pretraining, joint video loss, future-frame conditioning) all help but saturated in-distribution benchmarks hide their effect — removing the video loss barely changes LIBERO yet drops DROID-trained RoboLab success from 38.4% to 2.6%; video pretraining matters most under visual perturbation in low-data regimes; conditioning on the predicted future matters most for generalization. Coupling architecture mainly sets compute cost, not success; frozen VLM features and sparse observation history strongly improve success; heavy VAE spatial compression hides the benefit of larger backbones; semantic (DINOv2) prediction targets yield strong WAMs even without video pretraining. Combining the best choices, their 1.3B WAM trained only on DROID reaches 49.9% on RoboLab-120 and 53.6% on MolmoSpaces (first on both), with ~15× less training compute than the next-best model, and 80% average success on eight real-robot tasks.

## 3. Problem & prior work
| Prior approach (as the paper describes it) | Its limitation (paper's words, paraphrased) | Where |
|---|---|---|
| VLA policies initialized from VLMs (RT-1/RT-2, Octo, OpenVLA, π0, π0.5) | Action generation builds on semantic understanding, but video backbones were proposed as an alternative dynamics prior | `introv2.tex:8-11`, `related.tex:6-7` |
| WAMs built on pretrained video generators (VPP, Cosmos Policy, DreamZero) | Design involves many coupled choices (coupling architecture, amount of video pretraining, prediction space, history, horizon) — unclear which matter | `introv2.tex:10-14` |
| Prior WAM papers each change several design choices at once (backbone, data mixture, protocol) | Comparisons cannot attribute success differences to any single choice; baselines rarely re-implemented | `introv2.tex:14-18`, `related.tex:27` |
| Inverse-dynamics WAMs (UniPi, AVDC): generate video plan, then recover actions | Errors in generated video propagate directly to actions | `related.tex:9-11` |
| Fast-WAM: skips test-time future video generation | Found <1 pt effect of skipping test-time generation and 4–8 pts for removing training video loss — but only on LIBERO/RoboTwin, single-dataset sim benchmarks | `related.tex:38-40` |
| Controlled WAM studies (OpenWAM-α, Tang et al., Fast-WAM) | Closed-loop evals only in the same sim benchmarks that provided training data; scaling to larger real-world datasets left open | `related.tex:40` |
| VLM backbones proposed as alternative to video backbones | Paper shows the two priors are complementary rather than substitutes | `introv2.tex:32` |

## 4. Contributions (as the paper states them)
1. A controlled study of the WAM design space across data regimes: shared reference configuration, one axis varied at a time, matched data/training, multi-seed evaluation, compute reported alongside success; multiple sim benchmarks + real-robot validation (`introv2.tex:44`).
2. Findings and recommendations on what matters for WAMs, incl. practical recommendations under limited compute (Appendix "Practical Recommendations", 12 items).
3. A high-performing, efficient WAM recipe (WAMology-1): first among open-weight policies on RoboLab-120 and MolmoSpaces and first among policies without robot pretraining on RoboDojo, at a fraction of the compute of the next-best model.
4. Code and model release (announced; link not yet available at reading time).
Scale of study: >200 trained robot foundation models, >3 million evaluation rollouts (`introv2.tex:22`, abstract).

## 5. Method
### 5.1 Problem formulation (`preliminaries.tex` §Problem Formulation)
- Language-conditioned visuomotor policy trained by imitation learning. Dataset of demo episodes with language instructions; at test time instruction ℓ fixed per episode.
- Policy π_θ(a_{t:t+H} | ℓ, o_≤t, p_t): predicts a chunk of H future actions a ∈ R^{H×d_a} from instruction, camera observation(s) (optionally history o_<t) and proprioception p_t.
- At execution only the first K ≤ H actions are run, then a new chunk is predicted (ACT / diffusion-policy style).

### 5.2 Latent video diffusion backbone (`preliminaries.tex` §Latent Video Diffusion Backbones)
- Videos denoised in the latent space of a causal video VAE (Wan family). The causal VAE encodes the first frame alone and every following group of four frames into one latent frame: a clip of 1+4k frames → 1+k latent frames. Each latent frame is compressed spatially by factor f per side.
- DiT splits each latent frame into 2×2 patches: an H_img×W_img image yields H_img·W_img/(2f)² tokens per latent frame.
- Wan 2.1 (1.3B DiT): VAE with f=8. Wan 2.2 (5B DiT): VAE with f=16.
- Two 192×320 camera views concatenated into one canvas → 480 tokens/latent frame with Wan 2.1, only 120 with Wan 2.2. Token count is set by VAE + input resolution, not DiT parameter count; DiT compute grows with tokens, so the 5B model at same resolution needs FEWER training FLOPs per sample than 1.3B.

### 5.3 WAM formulation and joint loss (`preliminaries.tex` §World Action Models, Eq. 1)
- WAM defined as: a policy that jointly models future visual dynamics and actions, typically initialized from a pretrained video generation model. Focus family: flow-matching video DiTs + causal video VAE.
- Frozen causal VAE encodes the clip into clean context latents c_vis followed by L future latent frames v covering the action horizon at temporal stride s camera frames.
- Both v and a trained with flow matching, noise levels σ_v, σ_a ∈ [0,1]: model receives linear interpolation between clean target (σ=0) and Gaussian noise (σ=1) and predicts the velocity. Only v and a are noised; c_vis given clean and excluded from loss. σ_a and σ_v tied or independent depending on coupling.
- Joint objective (Eq. `eq:joint_loss`):
  L = λ_v · L_video + λ_a · L_action
  (λ_v=0 → action-only training; λ_a=0 → video-only adaptation).
- Inference: needs only c_vis; generates v and a by integrating velocity from noise to clean, without decoding video latents to pixels. 2 Euler steps on LIBERO benchmarks, 4 on all others.

### 5.4 Shared training protocol (`experimental_setup.tex` §Training and Evaluation Protocol)
- AdamW, lr 1e-4 (backbone and action modules), 2,000-step linear warmup, weight decay 0.01, gradient clipping at global norm 1.0, bfloat16 mixed precision.
- Seeds: 3 on DROID and LIBERO, 2 on RoboDojo. Default checkpoints: DROID 60k steps, RoboDojo 20k, LIBERO 5k (world-modeling ablation extends LIBERO training to 20k steps).
- EMA of weights, decay 0.999; all main results use EMA weights. EMA beats raw weights in 92 of 96 evaluated checkpoint pairs.
- Denoising steps: 2 on LIBERO, 4 on RoboDojo and DROID-trained benchmarks. Executed actions per chunk: 24 without history, 15 with history.
- Recipe training (`methods.tex` §The WAMology-1 Recipe): lr 1e-4, 2,000 warmup steps, cosine decay.

### 5.5 Training data (`experimental_setup.tex` Table `tab:train_eval`)
- Three sources, never mixed within one model:
  - LIBERO (4 suites: Spatial, Object, Goal, Long), Franka single arm.
  - RoboDojo demonstrations: ARX-X5 bimanual, 3,500 demos (100 trajectories × 35 tasks), evaluated on all 42 tasks under RoboDojo Verified protocol.
  - DROID (real, Franka single arm): the filtered DROID release of DreamZero (OpenPI idle filter removing non-moving sequences).
- Data sources span 1.7k to 57.8k demonstrations (`methods.tex:37`).
- Episodes per eval: LIBERO 2,000; LIBERO-Plus 10,030; LIBERO-PRO 24,000; LIBERO-MAX 8,000 pairs; RoboDojo 2,100; RoboLab-40 800; RoboLab-120 1,200; MolmoSpaces 8,915; MolmoSpaces-CommonSense 6,500.
- 50 episodes per task on LIBERO and RoboDojo (RoboDojo's 12 Generalization tasks: 25 standard + 25 randomized); 10 per task on RoboLab-120, 20 on RoboLab-40.

### 5.6 Benchmarks (`experimental_setup.tex` §Simulation Benchmarks)
- LIBERO family: train on 4 standard suites; evaluate in-domain + zero-shot on LIBERO-Plus, LIBERO-PRO (perturb scene before episode: camera, lighting, layout, instruction, dynamics), LIBERO-MAX (perturbs scene during episode).
- RoboDojo: 42-task bimanual ARX-X5 benchmark; 5 diagnostic categories (Memory, Generalization, Precision, Long-Horizon, Open-Ended); Open-Ended tests zero-shot transfer (7 of 8 tasks have no training demos).
- RoboLab-120: real-to-sim suite of 120 Franka tabletop tasks in cluttered scenes; models train only on real DROID and evaluate zero-shot in sim. RoboLab-40 = 40-task subset; correlates with RoboLab-120 at Pearson r=0.98, Spearman ρ=0.97.
- MolmoSpaces: 9 manipulation tasks in procedurally generated house scenes; MolmoSpaces-CommonSense: 7 commonsense splits incl. occluded/covered targets (8th split "Pick with Affordance" not evaluated — grasp annotations not public).

### 5.7 Frozen VLM conditioning (`methods.tex` §Conditioning on a Frozen VLM)
- Frozen RynnBrain 1.1 (2B), an embodied VLM. Features from four RynnBrain layers fused through a learned projection, fed into every second video block via a parallel cross-attention branch; output projection initialized to zeros (branch starts as no-op).
- VLA baseline: same RynnBrain backbone + flow-matching action expert (GR00T/FLOWER style) cross-attending to fused VLM features in every block; full VLM fine-tuned together with action expert (outperformed frozen VLM on every benchmark).

## 6. Numbers
| Quantity | Value | Source | Where |
|---|---|---|---|
| Study scale | >200 policies trained, >3M closed-loop rollouts | abstract; `introv2.tex:22` | abstract, §1 |
| Reference backbone | Wan 2.1, 1.3B DiT, VAE f=8 | `preliminaries.tex:26`, `experimental_setup.tex:14` | §2.2, §3.1 |
| Large backbone | Wan 2.2, 5B DiT, VAE f=16 | `preliminaries.tex:26` | §2.2 |
| Tokens per latent frame (2×192×320 canvas) | 480 (Wan2.1) vs 120 (Wan2.2) | `preliminaries.tex:27` | §2.2 |
| Euler steps at inference | 2 (LIBERO), 4 (all others) | `preliminaries.tex:52` | §2.3 |
| Learning rate | 1e-4, 2,000-step warmup, wd 0.01, clip 1.0, bf16 | `experimental_setup.tex:167` | §3.5 |
| EMA decay | 0.999; EMA better in 92/96 checkpoints | `experimental_setup.tex:173-174` | §3.5 |
| Seeds | 3 (DROID, LIBERO), 2 (RoboDojo) | `experimental_setup.tex:168` | §3.5 |
| Checkpoints reported | DROID 60k, RoboDojo 20k, LIBERO 5k (WM ablation 20k) | `experimental_setup.tex:169`, `methods.tex:36` | §3.5, §4.1 |
| RoboDojo training data | 3,500 demos (100 traj × 35 tasks), ARX-X5 | `experimental_setup.tex:72`, `appendix.tex:198` | §3.3 |
| Data range across sources | 1.7k – 57.8k demonstrations | `methods.tex:37` | §4.1 |
| RoboLab-40 vs -120 correlation | Pearson r=0.98, Spearman ρ=0.97 | `experimental_setup.tex:79` | §3.3 |
| VLM used | RynnBrain 1.1 (2B), frozen; 4 layers fused; parallel cross-attn every 2nd video block; zero-init output projection | `methods.tex:167-170` | §4.3 |
| VLM training overhead | +5–6% training FLOPs; +57–65 ms and +4.3 GiB serving (H100, torch.compile) | `methods.tex:187-188` | §4.3 |
| Semantic-target projection | normalized patch features → 128 channels via training-set PCA, stacked across 4 frames per latent | `methods.tex:255` | §4.5 |
| Target encoder compute | 3.0–5.0 TFLOPs/sample (DINOv2, V-JEPA2, tracks) vs 5.7–8.2 (Wan VAE) | `methods.tex:256` | §4.5 |
| History design | first episode frame + 8 past frames spaced 1 s apart (7 s total) → 3 clean context latents; 1,440 vs 480 context tokens (Wan 2.1) | `methods.tex:291-292` | §4.6 |
| History cost | video sequence +50%, training FLOPs +51–59%, +15–74 ms compiled-H100 latency, peak memory unchanged | `methods.tex:306` | §4.6 |
| Future horizon | 3 future latents at stride 3 (2.4 s) best on DROID: +4.5 to +8.8 pts on RoboLab-40 vs shorter/longer (single seed) | `methods.tex:308` | §4.6 |
| Coupling training compute | 25.0–25.2 TFLOPs/sample for 4 of 5 joint designs; Action Image +19% FLOPs | `methods.tex:146` | §4.2 |
| Coupling serving latency (H100, torch.compile) | single-backbone 148–156 ms/chunk; MoT slowest 230 ms (1.6×) | `methods.tex:147,152` | §4.2 |
| Full recipe serving | 365 ms/chunk, 20.7 GiB (benchmark setting, 4 steps); 208 ms (~5 Hz chunk updates) low-latency setting (2 steps, context-only VAE encode) | `methods.tex:352-353` | §5.1 |
| Compute estimate formula | 6·N·T backbone FLOPs (excludes attention, frozen encoders, action heads → lower estimate) | `appendix.tex:875+` | App. compute |
| Reference conversion | 0.078 ZFLOPs ≈ 1 GB300 GPU-day at 40% utilization of dense BF16 peak | `appendix.tex` (compute section) | App. compute |
| WAMology-1 (MoT) robot-stage compute | 2.5 ZFLOPs (N=1.42B, 50k×2048 steps, 2,880 tokens/sample) | `appendix.tex` Table `tab:compute_inputs` | App. |
| WAMology-1 Action Image compute | 3.5 ZFLOPs (60k×2048, 3,360 tokens) | Table `tab:compute_inputs` | App. |
| Action Image 60k-step run wall-clock | ~140 GB300 GPU-days | `appendix.tex` (compute section) | App. |
| Real-robot protocol | 8 tasks × 20 trials = 160 trials; Franka in DROID configuration (2 static + 1 wrist camera); success limit 60 s or 120 s; all policies same 20 initial conditions; served from one GB300; WAMs use 4 denoising steps; 15 actions/chunk with history, 24 without; synchronous execution | `experimental_setup.tex:145-160` | §3.4 |
| Real-robot model names | WAMology-1 (= MoT + RynnBrain + history), WAMology-1 (no history), WAMology-1-DINO (from scratch on DROID, predicts DINOv2) | `main_tech_report.tex:95-97`, `methods.tex:360` | macros, §5.2 |

## 7. Experiments

### 7.1 Axis 1 — Role of world modeling (`methods.tex` §4.1, Figure `fig:wm_effects`)
Five models, same data/budget/architecture (Wan 2.1 1.3B + Intermediate action coupling + frozen RynnBrain conditioning): Full WAM; No video pretraining (random Wan init); No future conditioning (action head reads context-only second pass; resembles Fast-WAM); No video loss (also drops future conditioning); Action only (both dropped).
| Finding | Numbers | Where |
|---|---|---|
| Removing any component lowers success on all 7 suites; every 95% CI excludes zero | — | `methods.tex:55` |
| No video loss retains share of full-WAM success | LIBERO 97% (95.4% vs 98.3%); LIBERO-MAX 80%; RoboDojo 35%; RoboLab-120 7% (2.6% vs 38.4%); MolmoSpaces 44% | `methods.tex:56-59`, takeaway `tk:world_modeling` |
| Video pretraining under perturbation | +12.5 pts LIBERO-PRO, +16.1 pts LIBERO-MAX; random init collapses on glare/visual noise 7.8% vs 77.9% | `methods.tex:62` |
| Video pretraining on DROID | −20.6 pts RoboLab-120, −11.5 pts MolmoSpaces; random init plateaus near 35% on RoboLab-40 | `methods.tex:63-64` |
| Pretraining insufficient without video loss | tie on RoboLab-120 (2.6% pretrained vs 3.3% random); MolmoSpaces differ by 3.7 pts | `methods.tex:65` |
| Video loss necessity on DROID | both no-video-loss models stay below 8% on RoboLab-40 at every checkpoint; full WAM improves to 60.6% (RoboLab-40, 60k steps); no-pretraining plateaus near 35% | `methods.tex:68`, Fig `fig:wm_curves` caption |
| Video loss isolated effect | retained success falls 36%→7% on RoboLab-120, 66%→44% on MolmoSpaces | `methods.tex:70` |
| Video loss as regularizer | dropping it lowers training action loss but raises held-out action error | `methods.tex:71` |
| Future conditioning on standard LIBERO | only +1.3 pts (matches Fast-WAM) | `methods.tex:74` |
| Future conditioning retained share without it | RoboDojo 48%, RoboLab-120 36%, MolmoSpaces 66% | `methods.tex:76` |
| Future conditioning hurts under camera perturbation | No future conditioning beats full WAM on camera shifts: LIBERO-Plus +6.6, LIBERO-PRO +18.7, LIBERO-MAX +3.8 | `methods.tex:80-81` |
| Test-time noise future decomposition | noise-future 26.3 ± 1.4% on RoboLab-120, between full (38.4%) and No-FC (13.9%); 24.4-pt gap splits into 12.0 pts (test-time video predictions) + 12.4 pts (representation shaping during training) | `methods.tex:82` |
| Recommendation 1 | removing any of the three components on DROID costs 21.5–32.7 pts on RoboLab-40 | `appendix.tex` Recommendations item 1 |

### 7.2 Axis 2 — Coupling architecture (`methods.tex` §4.2, Table `tab:video_action_coupling`)
Six architectures on Wan 2.1 (1.3B), ~50k eval rollouts per seed. Success (%):
| Architecture | LIBERO | Plus | PRO | MAX base | MAX dyn. | RoboDojo | RL-120 | MolmoSp. | Avg. |
|---|---|---|---|---|---|---|---|---|---|
| Action Image | 98.1 | 85.0 | 61.3 | 79.7 | 61.5 | 14.6 | 30.7 | 32.1 | 40.8 |
| Intermediate | 98.3 | 83.7 | 60.8 | 78.4 | 60.1 | 14.1 | 28.3 | 32.1 | 39.5 |
| MoT | 98.5 | 82.3 | 59.8 | 77.5 | 60.2 | 14.3 | 32.0 | 33.6 | 40.7 |
| Token Sequence | 97.9 | 82.5 | 57.5 | 76.5 | 57.4 | 14.6 | 30.8 | 32.3 | 39.9 |
| Fused Token | 97.4 | 82.2 | 60.0 | 76.9 | 59.2 | 11.5 | 29.4 | 30.8 | 38.7 |
| SimpleWAM (λ_v=0) | 96.7 | 75.1 | 48.2 | 66.1 | 44.7 | 1.7 | 1.3 | 16.1 | 23.0 |
- Five joint designs stay within 4.1 pts of each other on every benchmark; SimpleWAM (drops future video prediction) weakest on every benchmark (avg 23.0% vs 38.7–40.8%; RL-120 1.3%). (`methods.tex:136-138`)
- Fused Token weakest joint design: 38.7% avg, 2.1 pts below Action Image (40.8%). Remaining four within 1.3 pts on average (39.5–40.8%). (`methods.tex:139-140`)
- Architecture definitions (`methods.tex:121-128`): (a) Action Image — tile action chunk into one extra video latent frame (Cosmos Policy); (b) Fused Token — gated projection of action embeddings into video tokens + lightweight head (UVA); (c) Token Sequence — one token per action timestep appended to video sequence, jointly denoised (DreamZero, Cosmos 3); (d) MoT — every second video block paired with narrower action expert via asymmetric shared self-attention, actions attend to video not vice versa (π0/MoT, Motus, LingBot-VA, Fast-WAM); (e) Intermediate — separate from-scratch Action-DiT cross-attending to intermediate backbone features (VPP, mimic-video); (f) SimpleWAM — Intermediate without future video prediction (λ_v=0).
- RL-120 column: mean over 3 seeds of each seed's best checkpoint; MolmoSp.: mean over 3 seeds at 60k steps (SimpleWAM: 10k); RoboDojo: official full protocol (2,100 episodes) at 20k steps; Avg.: equal-weight mean of LIBERO-family average, RoboDojo, RL-120. (Table caption)

### 7.3 Axis 3 — Frozen VLM conditioning (`methods.tex` §4.3, Table `tab:vlm_ablation`)
Success (%) without/with frozen RynnBrain (Wan 2.1 1.3B, no observation history; 3 seeds, RoboDojo 2):
| Model | LIBERO-Plus | LIBERO-PRO | RoboDojo | RL-120 | Molmo | Molmo-CS |
|---|---|---|---|---|---|---|
| Action Img – | 85.0 | 61.3 | 14.6 | 30.7 | 32.1 | 18.2 |
| Action Img +VLM | 83.9 | 59.0 | 14.6 | 38.4 | 38.8 | 21.5 |
| MoT – | 83.1 | 60.7 | 14.3 | 32.0 | 33.6 | 18.1 |
| MoT +VLM | 83.4 | 60.0 | 15.3 | 42.8 | 40.6 | 22.4 |
| VLA (fine-tuned RynnBrain + action expert) | 76.2 | 56.8 | 6.0 | 17.6 | 28.6 | 10.8 |
- VLA-only trails even video-only WAMs on all six benchmarks (e.g. 17.6% vs 30.7–32.0% on RL-120; 6.0% vs 14.3–14.6% on RoboDojo) → semantic priors alone do not replace video dynamics under single-dataset training. (`methods.tex:179-180`)
- +VLM gains averaged across Action Image and MoT: +9.3 pts RL-120, +6.9 pts MolmoSpaces, +3.8 pts MolmoSpaces-CommonSense. (`methods.tex:181`)
- On benchmarks reusing training instructions: MoT changes ≤1.0 pt; Action Image unchanged on RoboDojo, −1.1 on LIBERO-Plus, −2.3 on LIBERO-PRO. OpenWAM-α reports +0.24 on in-domain RoboTwin 2.0. (`methods.tex:183-186`)

### 7.4 Axis 4 — Backbone size vs VAE compression (`methods.tex` §4.4)
All runs: MoT on DROID with sparse history + frozen RynnBrain; RoboLab numbers use best RoboLab-40 checkpoint per seed. RoboLab-120 success (%):
| Setting | Value | Where |
|---|---|---|
| From scratch, 8× VAE (480 tok) vs 16× VAE (120 tok), 1.3B | 16.2 vs 12.4 | `methods.tex:208` |
| From scratch, same comparison, 5B | 22.3 vs 16.2 | `methods.tex:208` |
| Pretrained Wan 2.1 (1.3B), halving resolution 480→120 tok | 46.5 → 32.7 | `methods.tex:210` |
| Pretrained Wan 2.2 (5B) at default 120 tok vs Wan 2.1 at 480 tok | 41.7 vs 46.5 | `methods.tex:211` |
| Wan 2.2 upsampled 2× to 480 tok | 42.9 (+1.2 pts), at 3× training cost (124.0 vs 41.2 TFLOPs/sample) | `methods.tex:213` |
| From scratch 5B vs 1.3B | 5B wins under both VAEs | `methods.tex:218` |
| Pretrained at 120 tok | 5B 41.7 vs 1.3B 32.7 | `methods.tex:219` |
| Pretrained at matched 480 tok | 5B ties on RoboLab-40 (70.4 vs 70.7), 3.6 pts below on RoboLab-120 | `methods.tex:220` |
| Full MoT recipe compute | 5B@120 tok: 31.2 TFLOPs/sample, 293 ms — cheaper than 1.3B@480 tok: 41.2 TFLOPs, 365 ms; 5B@480 tok: 124.0 TFLOPs, 531 ms | `methods.tex:224-225` |
| From scratch matched compute | 5B@120 tok and 1.3B@480 tok both reach 16.2% on RoboLab-120 | `methods.tex:227` |

### 7.5 Axis 5 — Visual representation target (`methods.tex` §4.5)
Four future-stream targets on randomly initialized Intermediate DiT with frozen RynnBrain (1.3B on LIBERO/RoboDojo; 5B Wan 2.2 on DROID): (i) Wan VAE pixel latents; (ii) DINOv2-L (with registers) patch features; (iii) V-JEPA 2 per-frame ViT-L patch features; (iv) point tracks (2D motion + visibility per token from frozen CoTracker3). All share frame timing and 16-pixel token grid.
| Finding | Numbers | Where |
|---|---|---|
| LIBERO 1.3B, standard LIBERO / LIBERO-Plus | 95–97% / 77.6 vs 76.9 (DINOv2 vs Wan VAE — no gain) | `methods.tex:259` |
| LIBERO-PRO / LIBERO-MAX | DINOv2 +3.4 pts / +7.3 pts (50.2 vs 43.0 on MAX); V-JEPA 2 in between; point tracks −4.6 on MAX | `methods.tex:259` |
| RoboDojo (all from-scratch near 10%) | Wan VAE 10.2 vs DINOv2 7.6 — semantic targets not universally better in-domain | `methods.tex:260` |
| DROID 5B: DINOv2 vs Wan VAE | RL-120 17.9 → 31.5; MolmoSpaces 28.9 → 35.2; V-JEPA 2 and point tracks within 1.6 pts of Wan VAE | `methods.tex:262-263` |
| Best of three 5B DINOv2 seeds | 35.0% RL-120 (mean 31.5) — surpasses π0.5 (28.0%) and DreamZero (25.7%), 1.8 pts below Cosmos 3-Nano (36.8%) (all three single-run, from RoboLab paper) | `methods.tex:264-265` |
| 1.3B DROID | DINOv2 +8.5 pts MolmoSpaces; RL-120 +1.4 pts, 95% CI [−12.6, 15.4] | `methods.tex:266` |
| Linear ridge probes, 4,500 held-out DROID windows | end-effector position R²=0.40 (DINOv2) vs 0.16 (Wan VAE); joint positions 0.17 vs 0.04; point tracks: motion R²=0.32, static state 0.09 | `methods.tex:269` |
| Real-to-sim probe transfer | only DINOv2 context probe predicts end-effector position (R²=0.32, r=0.69); Wan VAE probe fails (R²=−1.13, r≈0); future latents: DINOv2 best joint positions (r=0.39), point tracks best joint motion (r=0.57) | `methods.tex:270-271` |

### 7.6 Axis 6 — Sequence design (`methods.tex` §4.6)
| Finding | Numbers | Where |
|---|---|---|
| Sparse history effect on challenging benchmarks (Action Image & MoT) | improves or matches on every challenging benchmark; within 0.8 pts on saturated LIBERO | `methods.tex:297` |
| Gains | LIBERO-Plus +2.2–3.9 pts; RoboDojo +7.7–9.5 pts; MolmoSpaces +13.0–14.5 pts | `methods.tex:298` |
| RoboLab-120 | Action Image 38.4 → 44.9 (+6.5); MoT 42.8 → 45.4 (+2.5, within seed spread without history) | `methods.tex:300` |
| Mechanism | roughly halves empty grasps per episode: 4.4 → 2.1 (Action Image), 3.9 → 2.2 (MoT); reduces object drops; shortens successful rollouts; gain from recent frames rather than frame 0 → closed-loop feedback for failed grasps | `methods.tex:303-305` |
| RoboDojo memory tasks | large parts of gain from memory tasks (solving "cover blocks", more than doubling "match and pick from conveyor"); Generalization and Long-Horizon also improve | `methods.tex:299` |
| Horizon | 3 future latents at stride 3 (2.4 s) beats shorter/longer horizons on DROID by 4.5–8.8 pts on RoboLab-40 (single seed) | `methods.tex:308` |

### 7.7 Recipe: WAMology-1 (`methods.tex` §5)
Recipe = pretrained Wan 2.1 (1.3B) + 8× VAE (480 tok/latent) + frozen RynnBrain 1.1 (2B) conditioning + three-latent sparse history + three future latents at stride 3 (2.4 s); MoT coupling; trained solely on each target dataset (no robot pre/mid-training).
| Benchmark | WAMology-1 | Best baselines | Where |
|---|---|---|---|
| RoboLab-120 | 49.9% (first among open-weight zero-shot) | Praxis-1 46.2% (27B MoE, 2.8B active, mid-trained on 2.2–3.3T tokens; +3.7 behind us), FLUX 3 Action 42.9% (7B, 724k mid-training steps), Cosmos 3-Nano 36.8%, π0.5 28.0% | `methods.tex:331-333` |
| MolmoSpaces (9-task mean) | 53.6% | ZoeInside-VLA 49.5%, Cosmos 3-Nano 39.0% | `methods.tex:335` |
| MolmoSpaces-CommonSense | 26.2% | π0.5 7.5% (+18.7 pts, 3.5×) | `methods.tex:336` |
| RoboDojo | 23.8% — leads all models without robot pretraining (next best 10.3%) | InternW0-Δ 23.9% (5B Wan 2.2 MoT + frozen RynnBrain, >20,000 h robot+human data, 256 A800 GPUs); VPP2 (Wan 14B) 32.3%; top leaderboard entry 42.4% | `methods.tex:337-338` |
| Compute (RoboLab-120) | 2.5 ZFLOPs robot-stage vs ~38 ZFLOPs Praxis-1 → ~15× less at higher success | `methods.tex:341-342` |
| Compute (RoboDojo) | 0.41 ZFLOPs (Action Image) to match InternW0-Δ (≥17.3 ZFLOPs, ≥42×); VPP2 gains 8.5 pts at ≥19.7 ZFLOPs (>48×) | `methods.tex:343` |
Real robot (Table `tab:rw_results`, success % per task over 20 trials; Avg over 160 trials; inference ms per chunk on GB300):
| Policy | History | Fruit | Drill | Marker | Orange&lid | Stir | Pour | Towel | Pan lid | Avg | ms |
|---|---|---|---|---|---|---|---|---|---|---|---|
| π0.5 | – | 50.0 | 70.0 | 65.0 | 15.0 | 5.0 | 20.0 | 65.0 | 80.0 | 46.3 | 17 |
| Cosmos 3-Nano | – | 55.0 | 100.0 | 65.0 | 5.0 | 40.0 | 35.0 | 100.0 | 95.0 | 61.9 | 399 |
| DreamZero | ✓ | 60.0 | 95.0 | 80.0 | 35.0 | 60.0 | 55.0 | 100.0 | 85.0 | 71.3 | 1974 |
| WAMology-1-DINO | – | 40.0 | 50.0 | 70.0 | 40.0 | 20.0 | 15.0 | 70.0 | 55.0 | 45.0 | 156 |
| WAMology-1 (MoT) | – | 70.0 | 65.0 | 80.0 | 35.0 | 10.0 | 45.0 | 100.0 | 80.0 | 60.6 | 238 |
| WAMology-1 (MoT) | ✓ | 70.0 | 90.0 | 75.0 | 70.0 | 80.0 | 85.0 | 75.0 | 95.0 | 80.0 | 237 |
- Pour trial counts as success when ≥80% of beans reach the bowl. Largest gaps with history: stirring (80 vs 60 next best), pouring (85 vs 55), orange+lid (70 vs 40). Not best on drill in bin (90 vs 100) and marker in cup (75 vs 80). Towel folding exception: no-history 20/20, history 15/20. (`methods.tex:364-373`, Table caption)
- WAMology-1-DINO (from scratch on DROID, DINOv2 targets) reaches 45%, close to π0.5 (46%). (`methods.tex:373`)

### 7.8 RoboDojo leaderboard context (`tables/appendix/robodojo.tex`, Table `tab:robodojo_leaderboard`)
- Format: Score / SR (%), official RoboDojo Sim Leaderboard (update 2026-12-10, entries with avg score >12). Top: Logic-S0.5 (WAM, robot-PT) 48.40/42.35. Our no-robot-PT rows: Action Image 29.90/24.14; Token Sequence 29.11/23.16; MoT 27.99/22.02; Intermediate 27.97/22.33; Fused Token 26.84/21.24; SimpleWAM 9.23/6.04. (Note: the main-text RoboDojo numbers in §7.7 are from the Verified protocol at a specific checkpoint; the leaderboard rows above are the appendix leaderboard comparison.)

### 7.9 Practical recommendations (`appendix.tex` §Practical Recommendations, 12 items)
1. Keep all three world-modeling components (pretrained weights + video loss + future conditioning); on DROID removing any one costs 21.5–32.7 pts on RoboLab-40.
2. Do not judge design choices on saturated benchmarks alone.
3. Choose coupling architecture for simplicity and compute (joint designs within ~2 pts; latency differs up to 1.6×; removing future prediction — SimpleWAM — degrades every benchmark).
4. Add a frozen VLM when test instructions/objects are new (~5% more training FLOPs; +57–65 ms serving; no help on seen instructions).
5. Spend compute on spatial tokens before parameters.
6. Predict semantic features (frozen DINOv2) when training the video backbone from scratch.
7. Add a sparse observation history (first frame + 8 frames 1 s apart); most expensive add-on (+51–59% FLOPs).
8. Predict ~2.4 s into the future (3 latents at stride 3).
9. Fine-tune public video weights jointly on robot data (joint > two-stage video adaptation then action training).
10. Choose action representation per setup (relative best on DROID; absolute end-effector on RoboDojo).
11. Evaluate EMA weights (92/96).
12. Use RoboLab-40 to compare design choices during training (cannot separate models within a few points).

## 8. Limitations (as stated by the authors, `conclusion.tex:24-27`)
1. One axis varied at a time — interactions between design choices not studied.
2. Experiments limited to Wan video diffusion backbones up to 5B parameters and single-dataset training with up to 350 hours of robot data; whether trade-offs hold at Wan 14B scale or under multi-embodiment robot mid-training is open.
3. (Implicit, stated in §4.1) Cross-regime trend across the three data sources is descriptive, not a controlled scaling law (data sources differ in embodiment, task difficulty, test-time shift).
4. Probe-based evidence for DINOv2's advantage read as "consistent pattern rather than causal proof" (`methods.tex:272`).

## 9. Prerequisites a reader needs
- Imitation learning / visuomotor policies: action chunks, closed-loop rollout success rate — the whole study is measured this way.
- Flow matching / rectified flow: the training objective for both video and action streams (Eq. 1 context).
- Latent video diffusion: VAE latents, causal video VAE temporal grouping, DiT tokenization — needed to understand the compression/token-count findings.
- VLA vs WAM distinction: VLM-initialized policies vs video-initialized joint video+action policies.
- Real-to-sim transfer and zero-shot evaluation: why DROID-trained models are evaluated in simulation benchmarks.
- Action representation (relative vs absolute end-effector) — referenced by recommendation 10 (detail in appendix `app:action_repr`, not extracted here).

## 10. Open questions / UNVERIFIED items
- Code/weights release: announced ("We will release our code and trained models") but no repository link in the v1 source — UNVERIFIED at reading time; check the project page before the guide claims availability.
- Exact DROID filtered-set size: only the range "1.7k to 57.8k demonstrations" is stated (`methods.tex:37`); which source maps to which endpoint is not explicit — the 57.8k figure is presumably the filtered DROID set but the paper does not spell it out. Do not attribute without care.
- Action-representation ablation numbers (`app:action_repr`, Table `tab:action_space`) and action-space details were not extracted into this pack; recommendation 10 is quoted as stated.
- LIBERO suite demo counts per suite: not extracted.
- Figure-only values (e.g. exact bar values of Fig. `fig:wm_effects` per suite beyond those quoted in text, Fig. `fig:vae_tokens`, Fig. `fig:visual_rep`) are quoted only where the text states them.
- Baseline numbers for external models (Praxis-1, FLUX 3 Action, Cosmos 3-Nano, π0.5, DreamZero, InternW0-Δ, VPP2, ZoeInside-VLA) are taken from the cited papers, not re-run (`experimental_setup.tex:183`).