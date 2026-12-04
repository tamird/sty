export { ruffForkAudit } from './ruff-fork-audit.mjs';
import { solverInventory } from './solver-inventory.mjs';
export { solverInventory };
import { ruffForwardAudit } from './ruff-forward-audit.mjs';
export { ruffForwardAudit };

// Curation time; collecting provider observations does not advance it.
export const reviewedAt = '2026-12-04T13:26:41.174751+00:00';

export const projects = [
 {
  "name": "Bazel Skylib",
  "nextAction": "Review the qualified checker-pin amendment before updating #641.",
  "repo": "bazelbuild/bazel-skylib",
  "number": 641,
  "head": "72653c47516d08d74c05df23288b0d478b7e55d5",
  "draft": true,
  "summary": "Helper, collection, partial, provider and rule contracts.",
  "checks": "Paired official actions on bb64d86f and 680abd0 have identical diagnostics: 88 root files / 36 dependencies including docs/BUILD, with the same two warnings; five Gazelle files / 25 dependencies are clean. Both full automatic tracked-bzl inventories pass. No separate advisory selection was run.",
  "followup": "The public draft stays at 72653c47. Qualified fork bb3f13e changes only the workflow Sty pin to published 680abd0; the matrix, inputs and source code are unchanged. Public CI and review observations remain separate.",
  "dependencies": [
    [
      "Skylib #643",
      "https://github.com/bazelbuild/bazel-skylib/pull/643"
    ],
    [
      "Skylib #647",
      "https://github.com/bazelbuild/bazel-skylib/pull/647"
    ],
    [
      "Skylib #644",
      "https://github.com/bazelbuild/bazel-skylib/pull/644"
    ]
  ],
  "evidence": [
    {
      "label": "bb64d86f workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/ef607d28-2763-422d-a5c1-808f42805042"
    },
    {
      "label": "Published pin-only update",
      "url": "https://github.com/tamird/bazel-skylib/commit/72653c47516d08d74c05df23288b0d478b7e55d5"
    },
    {
      "label": "Historical 14d05b98 workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/8ff7faa8-2b15-4412-88dd-3bcdd71ec282"
    },
    {
      "label": "Earlier published workflow update",
      "url": "https://github.com/tamird/bazel-skylib/commit/0d67032913356f4e43f700a5e04b1efa20af96ae"
    },
    {
      "label": "Qualified checker-pin amendment; not PR head",
      "url": "https://github.com/tamird/bazel-skylib/commit/bb3f13e477cec37feae2e2754c1f4eab8820146f"
    },
    {
      "label": "Paired full automatic action inventories:identical findings",
      "url": "https://app.buildbuddy.io/invocation/02d4e867-c7b6-4275-a558-97e7b4891093"
    }
  ],
  "contributorReview": {
    "kind": "amendment",
    "status": "pending",
    "head": "bb3f13e477cec37feae2e2754c1f4eab8820146f",
    "baseHead": "72653c47516d08d74c05df23288b0d478b7e55d5",
    "url": "https://github.com/tamird/bazel-skylib/commit/bb3f13e477cec37feae2e2754c1f4eab8820146f",
    "title": "Update #641 to the current published checker",
    "summary": "Approve the exact workflow-only pin update to Sty 680abd0. Both automatic root/Gazelle actions pass with identical findings on the old and new checker.",
    "body": "Approve updating [Skylib #641](https://github.com/bazelbuild/bazel-skylib/pull/641) from `72653c47516d08d74c05df23288b0d478b7e55d5` to [bb3f13e477](https://github.com/tamird/bazel-skylib/commit/bb3f13e477cec37feae2e2754c1f4eab8820146f)? The verified personal branch is `prep/skylib-sty-680abd0`. The public PR remains a draft at the old head.\n\nOne commit changes only `.github/workflows/sty.yaml`: pin Sty from `bb64d86f` to published `680abd0`. The source, matrix and inputs are unchanged.\n\n[Paired official-action qualification](https://app.buildbuddy.io/invocation/02d4e867-c7b6-4275-a558-97e7b4891093) runs the complete automatic `--tracked-bzl` inventory on both pins. The root checks 88 files with 36 dependencies, including `docs/BUILD`, and retains the same two warnings. Gazelle checks five files with 25 dependencies cleanly. Both actions pass with zero changed findings; there is no separate advisory selection. This is checker-action evidence, not a new native project test or public CI result.\n\nComplete native range-diff and added commit:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 0d67032913356f4e43f700a5e04b1efa20af96ae..72653c47516d08d74c05df23288b0d478b7e55d5 0d67032913356f4e43f700a5e04b1efa20af96ae..bb3f13e477cec37feae2e2754c1f4eab8820146f\n```\n\n```diff\n1:  72653c4 = 1:  72653c4 Update the Sty checker to bb64d86f\n-:  ------- > 2:  bb3f13e Update the Sty checker to 680abd0\n```\n\n```diff\ncommit bb3f13e477cec37feae2e2754c1f4eab8820146f\nAuthor:     Tamir Duberstein <tamird@gmail.com>\nAuthorDate: Thu Dec 3 23:59:04 2026 -0500\nCommit:     Tamir Duberstein <tamird@gmail.com>\nCommitDate: Thu Dec 3 23:59:04 2026 -0500\n\n    Update the Sty checker to 680abd0\n\ndiff --git a/.github/workflows/sty.yaml b/.github/workflows/sty.yaml\nindex 1bba80d..2d93f69 100644\n--- a/.github/workflows/sty.yaml\n+++ b/.github/workflows/sty.yaml\n@@ -28,7 +28,7 @@ jobs:\n         with:\n           persist-credentials: false\n       # https://github.com/tamird/sty/blob/ed623d51f9aa44b5f3c9d0b165aa3369e6037d56/docs/github-actions.md\n-      - uses: tamird/sty@bb64d86f857c970d18b73b8255a40106fbf813ce\n+      - uses: tamird/sty@680abd0c46a7a3352ba5b4da0acecb9ad03942b1\n         with:\n           working-directory: ${{ matrix.workspace }}\n           bazel-version: '8.8.1'\n```\n"
  },
  "refinement": {
    "before": {
      "base": "0d67032913356f4e43f700a5e04b1efa20af96ae",
      "head": "72653c47516d08d74c05df23288b0d478b7e55d5"
    },
    "after": {
      "base": "0d67032913356f4e43f700a5e04b1efa20af96ae",
      "head": "bb3f13e477cec37feae2e2754c1f4eab8820146f"
    }
  }
},
 {
   "name": "rules_cc",
   "nextAction": "Review the qualified cumulative amendment and decide whether to update the existing draft PR.",
   "repo": "bazelbuild/rules_cc",
   "number": 940,
   "head": "370815600228a45d71ee2509222ad24b298a45cb",
   "draft": true,
   "summary": "C++ toolchain helper contracts and an upstream integration, with generic implementation signatures replacing redundant companion declarations.",
   "checks": "Final fork 4815cf9b on Sty 68fff58: 135 strict files, zero errors and 120 warnings. All 267 advisory requests are covered across 289 files (38,049 errors, 28 warnings, 13 infos), with no diagnostic changes from the preceding checker pin. Six two-sided caller controls pass. Seven native targets and buildifier pass on the same source before the workflow-only pin update.",
   "followup": "The public draft remains at 3708156. The source-binder audit is complete in the qualified fork candidate below; no amendment has been sent upstream. The prior 1e18 proposal remains held history. Published Sty 59312b0 repairs Subrule calls: the real six-argument rules_cc call and injected-private-override negative pass their controls. The file still has 323 strict diagnostics; this call now reports its unannotated input rather than not-callable, so this is not an overall count decrease. Coverage kwargs remain an upstream metadata dependency: native permissions apply at the calling module even after rebinding, while the exporter omits the three restricted arguments and their availability. A supported-discovery issue draft is recorded separately; no permissive checker overload is proposed.",
   "dependencies": [
     [
       "rules_cc #960",
       "https://github.com/bazelbuild/rules_cc/pull/960"
     ],
     [
       "rules_cc #967",
       "https://github.com/bazelbuild/rules_cc/pull/967"
     ]
   ],
   "evidence": [
     {
       "label": "Exact final 68fff58 action and caller controls",
       "url": "https://app.buildbuddy.io/invocation/74eea04c-7d19-47e5-b51b-4776d82a584d"
     },
     {
       "label": "Native targets and buildifier on final source",
       "url": "https://app.buildbuddy.io/invocation/411ea597-e7dc-434d-bbe9-e3ec68049350"
     },
     {
       "label": "Final reachable fork candidate",
       "url": "https://github.com/tamird/rules_cc/commit/4815cf9bca469a0e16bc1602172261325beacd80"
     },
     {
       "label": "Historical 1e18 fork-candidate qualification on bb64d86f",
       "url": "https://app.buildbuddy.io/invocation/ef822007-8ac5-4ca2-829c-a8dc83185fce"
     },
     {
       "label": "Earlier f587 qualification on Sty 383a1b4",
       "url": "https://app.buildbuddy.io/invocation/dbe5a459-ab5b-4745-b4bc-67c9764133d4"
     },
     {
       "label": "46 native tests on f587",
       "url": "https://app.buildbuddy.io/invocation/3caa5253-b8d0-48ee-93fd-b998742a8d3e"
     },
     {
       "label": "Current published PR head",
       "url": "https://github.com/tamird/rules_cc/commit/370815600228a45d71ee2509222ad24b298a45cb"
     },
     {
       "label": "Held prior amendment range-diff",
       "url": "https://tamird.github.io/sty/draft.html?view=table&draft=amendment-f25a766643c8efb2de5f#pr%3Abazelbuild%2Frules_cc%3A940"
     },
     {
       "label": "Historical 765 source-binder qualification",
       "url": "https://app.buildbuddy.io/invocation/59d7e21c-ce82-4263-a4a7-c2870ae33c8b"
     },
     {
       "label": "765 caller A/B: identical diagnostics",
       "url": "https://app.buildbuddy.io/invocation/c471011e-f3f6-48e7-9949-ab8573ddf71b"
     },
     {
       "label": "Delivered Subrule call and private-override control",
       "url": "https://app.buildbuddy.io/invocation/19ee842e-08a6-4b11-837b-da49db21ec20"
     },
     {
       "label": "Cross-module coverage caller restriction and omitted export",
       "url": "https://app.buildbuddy.io/invocation/e82a43d2-9d29-4ac1-a35d-776811eccc64"
     },
     {
       "label": "Actual rules_cc coverage off/on caller",
       "url": "https://app.buildbuddy.io/invocation/87d2d035-13a9-4638-b49b-9d7e97a91754"
     },
     {
       "label": "Published Sty Subrule call fix",
       "url": "https://github.com/tamird/sty/commit/59312b0aa5efccb986f97f0eaaf667d56262a008"
     }
   ],
   "refinement": {
     "before": {
       "base": "af07e548792cea0f81e667f09649bba32d406697",
       "head": "370815600228a45d71ee2509222ad24b298a45cb"
     },
     "after": {
       "base": "5acb7716bff5b62c5980720045f880b3cd0c3961",
       "head": "4815cf9bca469a0e16bc1602172261325beacd80"
     }
   },
   "settledReviews": [
     {
       "kind": "amendment",
       "status": "settled",
       "head": "1e18b226e8d4d1cfc37cb007d3c1dd56baac08c3",
       "baseHead": "370815600228a45d71ee2509222ad24b298a45cb",
       "url": "https://github.com/tamird/rules_cc/commit/1e18b226e8d4d1cfc37cb007d3c1dd56baac08c3",
       "title": "Update rules_cc #940 for upstream argument grouping",
       "summary": "Approve the upstream integration, added helper contracts and qualified Sty bb64d86f pin. The public PR remains unchanged.",
       "body": "Approve updating [rules_cc #940](https://github.com/bazelbuild/rules_cc/pull/940) to [1e18b226e](https://github.com/tamird/rules_cc/commit/1e18b226e8d4d1cfc37cb007d3c1dd56baac08c3)? The existing PR remains a draft.\n\nThe original 19 commits are unchanged. The upstream integration removes the retired `ArgsListInfo.by_action` contract, uses the new `get_args_by_action` helper, and preserves upstream’s empty-source and missing-factory handling. [The added helper contracts](https://github.com/tamird/rules_cc/commit/f587ab7e86919f9d7e7b6a6d97ad9aeaf091a4d9) describe the grouping and validation functions, with typed local collections and a value-preserving `dict(overrides)` copy. The last commit selects qualified Sty bb64d86f.\n\n[Exact-tree RBE workflow qualification](https://app.buildbuddy.io/invocation/ef822007-8ac5-4ca2-829c-a8dc83185fce): 136 strict files, zero errors and 120 warnings; all 267 advisory requests covered across 290 checked files, with 38,049 errors, 28 warnings and 13 infos. Every diagnostic matches the [earlier f587 candidate on Sty 383a1b4](https://app.buildbuddy.io/invocation/dbe5a459-ab5b-4745-b4bc-67c9764133d4). [46 native tests passed on f587](https://app.buildbuddy.io/invocation/3caa5253-b8d0-48ee-93fd-b998742a8d3e); only the workflow pin changed afterward.\n\nThe native range-diff omits merge commits, so the merge resolution is shown separately below.\n\n`git range-diff --no-color --no-dual-color --creation-factor=999 af07e548792cea0f81e667f09649bba32d406697..370815600228a45d71ee2509222ad24b298a45cb 5acb7716bff5b62c5980720045f880b3cd0c3961..1e18b226e8d4d1cfc37cb007d3c1dd56baac08c3`\n\n```diff\n 1:  49a5243 =  1:  49a5243 Describe C++ toolchain helpers and providers\n 2:  499a940 =  2:  499a940 Check and distribute rules_cc type contracts\n 3:  137977b =  3:  137977b Keep toolchain contracts beside their source\n 4:  eb77337 =  4:  eb77337 Move tool and repository types into source\n 5:  9726ba3 =  5:  9726ba3 Document the type source for forwarded keywords\n 6:  f7b50c8 =  6:  f7b50c8 Explain the source annotation limits\n 7:  8c03c36 =  7:  8c03c36 Reference sty by release tag\n 8:  77b942c =  8:  77b942c Select the strict sty rules as a group\n 9:  1659eaf =  9:  1659eaf Check rules_cc against released Skylib\n10:  2c2d835 = 10:  2c2d835 Refresh sty and diagnostic names\n11:  4a4d684 = 11:  4a4d684 Use the rebased sty receiver checkpoint\n12:  6640ec5 = 12:  6640ec5 Use the current Starlark checker\n13:  2d2a2f6 = 13:  2d2a2f6 Update the Sty checker\n14:  a5ec858 = 14:  a5ec858 Update the Sty checker\n15:  2cb902f = 15:  2cb902f Refresh sty\n16:  be53102 = 16:  be53102 Update the Sty checker\n17:  a8ab724 = 17:  a8ab724 Update sty to c1f42d68\n18:  a182352 = 18:  a182352 Update sty to 43d26607\n19:  3708156 = 19:  3708156 Update sty to 14d05b98\n -:  ------- > 20:  f587ab7 Type the rule-based toolchain argument helpers\n -:  ------- > 21:  1e18b22 Check rules_cc with the refreshed Sty checker\n```\n\n`git show --remerge-diff --format= b38ed7094b4d5aa4bbcd8b6efe9444ed72d0de5f`\n\n```diff\ndiff --git a/.github/workflows/sty.yaml b/.github/workflows/sty.yaml\nindex 952d36b..9f59184 100644\n--- a/.github/workflows/sty.yaml\n+++ b/.github/workflows/sty.yaml\n@@ -20,7 +20,7 @@ jobs:\n       - uses: actions/checkout@v4\n         with:\n           persist-credentials: false\n-      - uses: tamird/sty@14d05b98238e2c0bf7773c81bbeb209861a7145b\n+      - uses: tamird/sty@383a1b4330ac85ae1161dc7f5b29e9773194895f\n         with:\n           audit-loads: true\n           bazel-version: '9.3.0'\ndiff --git a/cc/private/rules_impl/objc_compilation_artifacts_info.bzl b/cc/private/rules_impl/objc_compilation_artifacts_info.bzl\nremerge CONFLICT (content): Merge conflict in cc/private/rules_impl/objc_compilation_artifacts_info.bzl\nindex 6ea303c..8a4746d 100644\n--- a/cc/private/rules_impl/objc_compilation_artifacts_info.bzl\n+++ b/cc/private/rules_impl/objc_compilation_artifacts_info.bzl\n@@ -56,26 +56,12 @@ def _compilation_artifacts_init(\n     # TODO(https://github.com/bazelbuild/rules_cc/pull/967): handle omitted sources and artifacts.\n     if (\n         non_arc_srcs or\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-        [s for s in srcs if s.is_directory or  # ty: ignore[not-iterable]\n-                            s.extension in COMPILABLE_OR_PRECOMPILED_SRC_EXTENSIONS]\n-||||||| af07e54\n-        [s for s in srcs if s.is_directory or\n-                            s.extension in COMPILABLE_OR_PRECOMPILED_SRC_EXTENSIONS]\n-=======\n         [s for s in (srcs or ()) if s.is_directory or\n                                     s.extension in COMPILABLE_OR_PRECOMPILED_SRC_EXTENSIONS]\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n     ):\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-        archive = intermediate_artifacts.archive()  # ty: ignore[missing-union-attribute]\n-||||||| af07e54\n-        archive = intermediate_artifacts.archive()\n-=======\n         if intermediate_artifacts == None:\n             fail(\"intermediate_artifacts is required to produce an archive\")\n         archive = intermediate_artifacts.archive()\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n     else:\n         archive = None\n     return {\ndiff --git a/cc/toolchains/cc_toolchain_info.bzli b/cc/toolchains/cc_toolchain_info.bzli\nindex fc8129b..337ec61 100644\n--- a/cc/toolchains/cc_toolchain_info.bzli\n+++ b/cc/toolchains/cc_toolchain_info.bzli\n@@ -4,7 +4,6 @@ load(\"@bazel_skylib//rules/directory:providers.bzl\", \"DirectoryInfo\")\n load(\"//cc:cc_toolchain_config_lib.bzli\", \"FlagGroupInfo\")\n \n type TypeRequirement = struct[{\"msg\": str, \"valid_types\": list[str], \"after_option_unwrap\": bool}]\n-type ActionArgs = struct[{\"action\": ActionTypeInfo, \"args\": Sequence[ArgsInfo], \"files\": depset[File]}]\n # TODO(https://github.com/bazelbuild/bazel/issues/31770): annotate the toolchain variable dictionaries\n # in Starlark once Bazel supports dictionaries with named, typed keys.\n type LeafVariableType = dict[{\"name\": Literal[\"unknown\", \"void\", \"string\", \"bool\", \"file\", \"directory\"], \"repr\": str}]\n@@ -128,14 +127,12 @@ def ArgsListInfo(\n         label: Label,\n         args: Sequence[ArgsInfo],\n         files: depset[File],\n-        by_action: Sequence[ActionArgs],\n         allowlist_include_directories: depset[DirectoryInfo],\n         allowlist_absolute_include_directories: depset[str],\n ) -> record[{\n     \"label\": Label,\n     \"args\": Sequence[ArgsInfo],\n     \"files\": depset[File],\n-    \"by_action\": Sequence[ActionArgs],\n     \"allowlist_include_directories\": depset[DirectoryInfo],\n     \"allowlist_absolute_include_directories\": depset[str],\n }]: ...\ndiff --git a/cc/toolchains/impl/collect.bzl b/cc/toolchains/impl/collect.bzl\nremerge CONFLICT (content): Merge conflict in cc/toolchains/impl/collect.bzl\nindex b814ecc..dfb34f1 100644\n--- a/cc/toolchains/impl/collect.bzl\n+++ b/cc/toolchains/impl/collect.bzl\n@@ -137,38 +137,11 @@ def collect_args_lists(targets, label):\n         together.\n     \"\"\"\n     args = []\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-    by_action = {}  # type: dict[ActionTypeInfo, _ActionAccumulator]\n-||||||| af07e54\n-    by_action = {}\n-=======\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n     transitive_files = []\n     for target in targets:\n         args_list = target[ArgsListInfo]\n         args.extend(args_list.args)\n         transitive_files.extend([args_info.files for args_info in args_list.args])\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-        for value in args_list.by_action:\n-            action_args = []  # type: list[ArgsInfo]\n-\n-            action_files = []  # type: list[depset[File]]\n-            out = by_action.setdefault(\n-                value.action,\n-                struct(args = action_args, transitive_files = action_files, action = value.action),\n-            )\n-            out.args.extend(value.args)\n-            out.transitive_files.append(value.files)\n-||||||| af07e54\n-        for value in args_list.by_action:\n-            out = by_action.setdefault(\n-                value.action,\n-                struct(args = [], transitive_files = [], action = value.action),\n-            )\n-            out.args.extend(value.args)\n-            out.transitive_files.append(value.files)\n-=======\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n \n     return ArgsListInfo(\n         label = label,\ndiff --git a/cc/toolchains/impl/collect.bzli b/cc/toolchains/impl/collect.bzli\nindex ac74ac1..3f20813 100644\n--- a/cc/toolchains/impl/collect.bzli\n+++ b/cc/toolchains/impl/collect.bzli\n@@ -3,9 +3,7 @@\n # TODO(https://github.com/bazelbuild/starlark/pull/362): Move collect_provider into source when a function declaration can bind\n # P to its provider and result. A comment cannot bind P or declare the collector protocol.\n \n-load(\"//cc/toolchains:cc_toolchain_info.bzli\", \"ActionTypeInfo\", \"ArgsInfo\", \"ArgsListInfo\", \"ToolInfo\")\n-\n-type _ActionAccumulator = struct[{\"action\": ActionTypeInfo, \"args\": list[ArgsInfo], \"transitive_files\": list[depset[File]]}]\n+load(\"//cc/toolchains:cc_toolchain_info.bzli\", \"ArgsListInfo\", \"ToolInfo\")\n \n class _Collector[T](Protocol):\n     def __call__(self, targets: Sequence[Target], direct: Sequence[T] = ..., transitive: list[depset[T]] = ...) -> depset[T]: ...\ndiff --git a/cc/toolchains/impl/external_feature.bzl b/cc/toolchains/impl/external_feature.bzl\nremerge CONFLICT (content): Merge conflict in cc/toolchains/impl/external_feature.bzl\nindex d518aa6..b9b899b 100644\n--- a/cc/toolchains/impl/external_feature.bzl\n+++ b/cc/toolchains/impl/external_feature.bzl\n@@ -36,14 +36,8 @@ def _cc_external_feature_impl(ctx):\n             label = ctx.label,\n             args = (),\n             files = depset([]),\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-            by_action = (),\n             allowlist_include_directories = depset(),\n             allowlist_absolute_include_directories = depset(),\n-||||||| af07e54\n-            by_action = (),\n-=======\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n         ),\n         implies = depset([]),\n         requires_any_of = (),\ndiff --git a/cc/toolchains/impl/legacy_converter.bzl b/cc/toolchains/impl/legacy_converter.bzl\nremerge CONFLICT (content): Merge conflict in cc/toolchains/impl/legacy_converter.bzl\nindex f4f66cc..019fa1e 100644\n--- a/cc/toolchains/impl/legacy_converter.bzl\n+++ b/cc/toolchains/impl/legacy_converter.bzl\n@@ -195,24 +195,12 @@ def convert_toolchain(toolchain):\n     # For that reason, there's additional logic in this function to ensure that the args are\n     # attached to the action configs directly, as that is the only way to ensure the correct\n     # ordering.\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n     args_by_action = {}  # type: dict[str, LegacyArgs]\n-    for a in toolchain.args.by_action:\n+    for action, action_args in get_args_by_action(toolchain.args.args).items():\n         flag_sets = []  # type: list[FlagSetInfo]\n         env_sets = []  # type: list[EnvSetInfo]\n-        args = args_by_action.setdefault(a.action.name, struct(flag_sets = flag_sets, env_sets = env_sets))\n-        new_args = _convert_args_sequence(a.args, strip_actions = True)\n-||||||| af07e54\n-    args_by_action = {}\n-    for a in toolchain.args.by_action:\n-        args = args_by_action.setdefault(a.action.name, struct(flag_sets = [], env_sets = []))\n-        new_args = _convert_args_sequence(a.args, strip_actions = True)\n-=======\n-    args_by_action = {}\n-    for action, action_args in get_args_by_action(toolchain.args.args).items():\n-        args = args_by_action.setdefault(action.name, struct(flag_sets = [], env_sets = []))\n+        args = args_by_action.setdefault(action.name, struct(flag_sets = flag_sets, env_sets = env_sets))\n         new_args = _convert_args_sequence(action_args, strip_actions = True)\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n         args.flag_sets.extend(new_args.flag_sets)\n         args.env_sets.extend(new_args.env_sets)\n \n```",
       "outcome": "held"
     }
   ],
   "contributorReview": {
     "kind": "amendment",
     "status": "pending",
     "head": "4815cf9bca469a0e16bc1602172261325beacd80",
     "baseHead": "370815600228a45d71ee2509222ad24b298a45cb",
     "url": "https://github.com/tamird/rules_cc/commit/4815cf9bca469a0e16bc1602172261325beacd80",
     "title": "Update rules_cc #940 with source generic contracts",
     "summary": "Approve the upstream integration, source generic signatures and qualified Sty pin as one amendment to the existing draft PR.",
     "body": "Approve updating [rules_cc #940](https://github.com/bazelbuild/rules_cc/pull/940) from `370815600` to [4815cf9bc](https://github.com/tamird/rules_cc/commit/4815cf9bca469a0e16bc1602172261325beacd80)? Keep the existing PR as a draft.\n\nThe original 19 commits are unchanged. The upstream merge adapts toolchain argument grouping to `get_args_by_action`, preserves empty-source and missing-factory handling, and adds the helper contracts reviewed in the earlier proposal. The merge resolution is shown separately because native range-diff omits merge commits.\n\nThe follow-through moves 16 generic helper signatures from companions onto their implementations. Shared protocols and schemas stay in companions; the now-empty postmark-initializer companion is removed and its implementation stays in strict checking. Runtime ASTs are identical across this signature migration. The final workflow pins qualified Sty `68fff58`.\n\n[Exact final action and six positive/negative caller controls](https://app.buildbuddy.io/invocation/74eea04c-7d19-47e5-b51b-4776d82a584d): 135 strict files, zero errors and 120 warnings; all 267 advisory requests covered across 289 checked files, with 38,049 errors, 28 warnings and 13 infos. Removing the empty companion accounts for the one-file decrease. Every advisory diagnostic matches the preceding Sty `71f3d75` run by file, location, rule, message and severity. The caller controls include rejecting integer keys against the declared `Target` bound.\n\n[Seven native targets and buildifier passed](https://app.buildbuddy.io/invocation/411ea597-e7dc-434d-bbe9-e3ec68049350) before the final workflow-only pin update. [The tool_map caller A/B](https://app.buildbuddy.io/invocation/c471011e-f3f6-48e7-9949-ab8573ddf71b) also produced identical diagnostics.\n\n`git range-diff --no-color --no-dual-color --creation-factor=999 af07e548792cea0f81e667f09649bba32d406697..370815600228a45d71ee2509222ad24b298a45cb 5acb7716bff5b62c5980720045f880b3cd0c3961..4815cf9bca469a0e16bc1602172261325beacd80`\n\n```diff\n 1:  49a5243 =  1:  49a5243 Describe C++ toolchain helpers and providers\n 2:  499a940 =  2:  499a940 Check and distribute rules_cc type contracts\n 3:  137977b =  3:  137977b Keep toolchain contracts beside their source\n 4:  eb77337 =  4:  eb77337 Move tool and repository types into source\n 5:  9726ba3 =  5:  9726ba3 Document the type source for forwarded keywords\n 6:  f7b50c8 =  6:  f7b50c8 Explain the source annotation limits\n 7:  8c03c36 =  7:  8c03c36 Reference sty by release tag\n 8:  77b942c =  8:  77b942c Select the strict sty rules as a group\n 9:  1659eaf =  9:  1659eaf Check rules_cc against released Skylib\n10:  2c2d835 = 10:  2c2d835 Refresh sty and diagnostic names\n11:  4a4d684 = 11:  4a4d684 Use the rebased sty receiver checkpoint\n12:  6640ec5 = 12:  6640ec5 Use the current Starlark checker\n13:  2d2a2f6 = 13:  2d2a2f6 Update the Sty checker\n14:  a5ec858 = 14:  a5ec858 Update the Sty checker\n15:  2cb902f = 15:  2cb902f Refresh sty\n16:  be53102 = 16:  be53102 Update the Sty checker\n17:  a8ab724 = 17:  a8ab724 Update sty to c1f42d68\n18:  a182352 = 18:  a182352 Update sty to 43d26607\n19:  3708156 = 19:  3708156 Update sty to 14d05b98\n -:  ------- > 20:  f587ab7 Type the rule-based toolchain argument helpers\n -:  ------- > 21:  1e18b22 Check rules_cc with the refreshed Sty checker\n -:  ------- > 22:  765748d Declare the cc_tool_map signature on its implementation\n -:  ------- > 23:  f5e4963 Move generic helper signatures into their implementations\n -:  ------- > 24:  4815cf9 Check the C++ toolchain contracts with Sty 68fff58\n```\n\n`git show --remerge-diff --format= b38ed7094b4d5aa4bbcd8b6efe9444ed72d0de5f`\n\n```diff\ndiff --git a/.github/workflows/sty.yaml b/.github/workflows/sty.yaml\nindex 952d36b..9f59184 100644\n--- a/.github/workflows/sty.yaml\n+++ b/.github/workflows/sty.yaml\n@@ -20,7 +20,7 @@ jobs:\n       - uses: actions/checkout@v4\n         with:\n           persist-credentials: false\n-      - uses: tamird/sty@14d05b98238e2c0bf7773c81bbeb209861a7145b\n+      - uses: tamird/sty@383a1b4330ac85ae1161dc7f5b29e9773194895f\n         with:\n           audit-loads: true\n           bazel-version: '9.3.0'\ndiff --git a/cc/private/rules_impl/objc_compilation_artifacts_info.bzl b/cc/private/rules_impl/objc_compilation_artifacts_info.bzl\nremerge CONFLICT (content): Merge conflict in cc/private/rules_impl/objc_compilation_artifacts_info.bzl\nindex 6ea303c..8a4746d 100644\n--- a/cc/private/rules_impl/objc_compilation_artifacts_info.bzl\n+++ b/cc/private/rules_impl/objc_compilation_artifacts_info.bzl\n@@ -56,26 +56,12 @@ def _compilation_artifacts_init(\n     # TODO(https://github.com/bazelbuild/rules_cc/pull/967): handle omitted sources and artifacts.\n     if (\n         non_arc_srcs or\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-        [s for s in srcs if s.is_directory or  # ty: ignore[not-iterable]\n-                            s.extension in COMPILABLE_OR_PRECOMPILED_SRC_EXTENSIONS]\n-||||||| af07e54\n-        [s for s in srcs if s.is_directory or\n-                            s.extension in COMPILABLE_OR_PRECOMPILED_SRC_EXTENSIONS]\n-=======\n         [s for s in (srcs or ()) if s.is_directory or\n                                     s.extension in COMPILABLE_OR_PRECOMPILED_SRC_EXTENSIONS]\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n     ):\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-        archive = intermediate_artifacts.archive()  # ty: ignore[missing-union-attribute]\n-||||||| af07e54\n-        archive = intermediate_artifacts.archive()\n-=======\n         if intermediate_artifacts == None:\n             fail(\"intermediate_artifacts is required to produce an archive\")\n         archive = intermediate_artifacts.archive()\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n     else:\n         archive = None\n     return {\ndiff --git a/cc/toolchains/cc_toolchain_info.bzli b/cc/toolchains/cc_toolchain_info.bzli\nindex fc8129b..337ec61 100644\n--- a/cc/toolchains/cc_toolchain_info.bzli\n+++ b/cc/toolchains/cc_toolchain_info.bzli\n@@ -4,7 +4,6 @@ load(\"@bazel_skylib//rules/directory:providers.bzl\", \"DirectoryInfo\")\n load(\"//cc:cc_toolchain_config_lib.bzli\", \"FlagGroupInfo\")\n \n type TypeRequirement = struct[{\"msg\": str, \"valid_types\": list[str], \"after_option_unwrap\": bool}]\n-type ActionArgs = struct[{\"action\": ActionTypeInfo, \"args\": Sequence[ArgsInfo], \"files\": depset[File]}]\n # TODO(https://github.com/bazelbuild/bazel/issues/31770): annotate the toolchain variable dictionaries\n # in Starlark once Bazel supports dictionaries with named, typed keys.\n type LeafVariableType = dict[{\"name\": Literal[\"unknown\", \"void\", \"string\", \"bool\", \"file\", \"directory\"], \"repr\": str}]\n@@ -128,14 +127,12 @@ def ArgsListInfo(\n         label: Label,\n         args: Sequence[ArgsInfo],\n         files: depset[File],\n-        by_action: Sequence[ActionArgs],\n         allowlist_include_directories: depset[DirectoryInfo],\n         allowlist_absolute_include_directories: depset[str],\n ) -> record[{\n     \"label\": Label,\n     \"args\": Sequence[ArgsInfo],\n     \"files\": depset[File],\n-    \"by_action\": Sequence[ActionArgs],\n     \"allowlist_include_directories\": depset[DirectoryInfo],\n     \"allowlist_absolute_include_directories\": depset[str],\n }]: ...\ndiff --git a/cc/toolchains/impl/collect.bzl b/cc/toolchains/impl/collect.bzl\nremerge CONFLICT (content): Merge conflict in cc/toolchains/impl/collect.bzl\nindex b814ecc..dfb34f1 100644\n--- a/cc/toolchains/impl/collect.bzl\n+++ b/cc/toolchains/impl/collect.bzl\n@@ -137,38 +137,11 @@ def collect_args_lists(targets, label):\n         together.\n     \"\"\"\n     args = []\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-    by_action = {}  # type: dict[ActionTypeInfo, _ActionAccumulator]\n-||||||| af07e54\n-    by_action = {}\n-=======\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n     transitive_files = []\n     for target in targets:\n         args_list = target[ArgsListInfo]\n         args.extend(args_list.args)\n         transitive_files.extend([args_info.files for args_info in args_list.args])\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-        for value in args_list.by_action:\n-            action_args = []  # type: list[ArgsInfo]\n-\n-            action_files = []  # type: list[depset[File]]\n-            out = by_action.setdefault(\n-                value.action,\n-                struct(args = action_args, transitive_files = action_files, action = value.action),\n-            )\n-            out.args.extend(value.args)\n-            out.transitive_files.append(value.files)\n-||||||| af07e54\n-        for value in args_list.by_action:\n-            out = by_action.setdefault(\n-                value.action,\n-                struct(args = [], transitive_files = [], action = value.action),\n-            )\n-            out.args.extend(value.args)\n-            out.transitive_files.append(value.files)\n-=======\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n \n     return ArgsListInfo(\n         label = label,\ndiff --git a/cc/toolchains/impl/collect.bzli b/cc/toolchains/impl/collect.bzli\nindex ac74ac1..3f20813 100644\n--- a/cc/toolchains/impl/collect.bzli\n+++ b/cc/toolchains/impl/collect.bzli\n@@ -3,9 +3,7 @@\n # TODO(https://github.com/bazelbuild/starlark/pull/362): Move collect_provider into source when a function declaration can bind\n # P to its provider and result. A comment cannot bind P or declare the collector protocol.\n \n-load(\"//cc/toolchains:cc_toolchain_info.bzli\", \"ActionTypeInfo\", \"ArgsInfo\", \"ArgsListInfo\", \"ToolInfo\")\n-\n-type _ActionAccumulator = struct[{\"action\": ActionTypeInfo, \"args\": list[ArgsInfo], \"transitive_files\": list[depset[File]]}]\n+load(\"//cc/toolchains:cc_toolchain_info.bzli\", \"ArgsListInfo\", \"ToolInfo\")\n \n class _Collector[T](Protocol):\n     def __call__(self, targets: Sequence[Target], direct: Sequence[T] = ..., transitive: list[depset[T]] = ...) -> depset[T]: ...\ndiff --git a/cc/toolchains/impl/external_feature.bzl b/cc/toolchains/impl/external_feature.bzl\nremerge CONFLICT (content): Merge conflict in cc/toolchains/impl/external_feature.bzl\nindex d518aa6..b9b899b 100644\n--- a/cc/toolchains/impl/external_feature.bzl\n+++ b/cc/toolchains/impl/external_feature.bzl\n@@ -36,14 +36,8 @@ def _cc_external_feature_impl(ctx):\n             label = ctx.label,\n             args = (),\n             files = depset([]),\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n-            by_action = (),\n             allowlist_include_directories = depset(),\n             allowlist_absolute_include_directories = depset(),\n-||||||| af07e54\n-            by_action = (),\n-=======\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n         ),\n         implies = depset([]),\n         requires_any_of = (),\ndiff --git a/cc/toolchains/impl/legacy_converter.bzl b/cc/toolchains/impl/legacy_converter.bzl\nremerge CONFLICT (content): Merge conflict in cc/toolchains/impl/legacy_converter.bzl\nindex f4f66cc..019fa1e 100644\n--- a/cc/toolchains/impl/legacy_converter.bzl\n+++ b/cc/toolchains/impl/legacy_converter.bzl\n@@ -195,24 +195,12 @@ def convert_toolchain(toolchain):\n     # For that reason, there's additional logic in this function to ensure that the args are\n     # attached to the action configs directly, as that is the only way to ensure the correct\n     # ordering.\n-<<<<<<< 3708156 (Update sty to 14d05b98)\n     args_by_action = {}  # type: dict[str, LegacyArgs]\n-    for a in toolchain.args.by_action:\n+    for action, action_args in get_args_by_action(toolchain.args.args).items():\n         flag_sets = []  # type: list[FlagSetInfo]\n         env_sets = []  # type: list[EnvSetInfo]\n-        args = args_by_action.setdefault(a.action.name, struct(flag_sets = flag_sets, env_sets = env_sets))\n-        new_args = _convert_args_sequence(a.args, strip_actions = True)\n-||||||| af07e54\n-    args_by_action = {}\n-    for a in toolchain.args.by_action:\n-        args = args_by_action.setdefault(a.action.name, struct(flag_sets = [], env_sets = []))\n-        new_args = _convert_args_sequence(a.args, strip_actions = True)\n-=======\n-    args_by_action = {}\n-    for action, action_args in get_args_by_action(toolchain.args.args).items():\n-        args = args_by_action.setdefault(action.name, struct(flag_sets = [], env_sets = []))\n+        args = args_by_action.setdefault(action.name, struct(flag_sets = flag_sets, env_sets = env_sets))\n         new_args = _convert_args_sequence(action_args, strip_actions = True)\n->>>>>>> 5acb771 (Fix archive output path mapping in cc_static_library (#998))\n         args.flag_sets.extend(new_args.flag_sets)\n         args.env_sets.extend(new_args.env_sets)\n```\n"
   }
 },
 {
   "name": "hermetic-llvm",
   "nextAction": "Relate the callback’s required fields to the caller’s attribute names inside Skylib’s factory. Sty already preserves a declared field’s generic type through the dictionary copy and writes.",
   "repo": "hermeticbuild/hermetic-llvm",
   "number": 835,
   "head": "a81a02d0b3dd5b1d7c28c1ba66cb6760104ece0a",
   "draft": true,
   "summary": "Public draft a81a02d still fails its Sty check. Personal staging 1de3ace pins Sty adf46fe and keeps rules_cc 0.2.28. Both native analysis tests passed before this workflow-only pin update.",
   "checks": "Public a81a02d: 46 successful checks and one failing Sty job (3 released-root, 31 example, 58 proposed-root errors). On staging 1de3ace, seven of eight selections pass. The rules_cc example passes with 762 warnings. The released root reports one error at Skylib’s rule(impl, attrs=attrs).",
   "followup": "Pinned Sty rejects a string attribute supplied to the Boolean coverage callback, including through a local factory alias. Broadening the callback to bare ctx or restricting it to target_under_test clears the factory-body error but rejects three valid LLVM registrations. The cc_library calls use the rule selected by rules_cc 0.2.28; 0.2.29 conflicts with LLVM’s coverage_enabled feature. Sty 321c4b0 resolves sh_binary from the installed module. Its audit changed the wording at 25 previously flagged sites (21 sh_test arguments to exec_test and four select() calls). The select experiments remain held because the ty change rejected a valid Python write, the list overload still inferred Unknown, and consumer annotations rejected valid selector addition.",
   "dependencies": [
     [
       "Skylib #641",
       "https://github.com/bazelbuild/bazel-skylib/pull/641"
     ],
     [
       "rules_cc #940",
       "https://github.com/bazelbuild/rules_cc/pull/940"
     ]
   ],
   "evidence": [
     {
       "label": "Eight selections at the staged LLVM pin",
       "url": "https://app.buildbuddy.io/invocation/bc927743-6ebd-4f3c-a4b2-3606528f807f"
     },
     {
       "label": "Three callback declarations against the factory and LLVM callers",
       "url": "https://app.buildbuddy.io/invocation/518702da-9a82-4234-8daa-526e7be80002"
     },
     {
       "label": "Generic attribute types through factory writes",
       "url": "https://app.buildbuddy.io/invocation/ed052532-7275-43e8-bf8f-437da55d9130"
     },
     {
       "label": "Released Skylib callback on Sty 0104ae3: valid and invalid registrations",
       "url": "https://app.buildbuddy.io/invocation/a611d661-79fd-4390-9bc4-fd39ad6e5059"
     },
     {
       "label": "All eight workflow selections on c543ced",
       "url": "https://app.buildbuddy.io/invocation/a1b16c56-d5ac-401d-bd9b-dbbb330efbeb"
     },
     {
       "label": "Native coverage and glibc header tests on c543ced",
       "url": "https://app.buildbuddy.io/invocation/a2d27b99-97db-43bb-8a6c-0deb7cc246bc"
     },
     {
       "label": "cc_library accepts the example and rejects integer srcs",
       "url": "https://app.buildbuddy.io/invocation/ade0374c-d1db-4090-bd14-f5ba8b26cbc8"
     },
     {
       "label": "Restore the original rules_cc version",
       "url": "https://github.com/tamird/hermetic-llvm/commit/507f06efe0446ec2c8949c3f3f4ceab6bb396ec3"
     },
     {
       "label": "Native coverage fails on rules_cc 0.2.29",
       "url": "https://app.buildbuddy.io/invocation/a0cc4770-62db-4b7a-bcae-36fad305622e"
     },
     {
       "label": "0.2.28 passes the native test and rejects the wrong attribute",
       "url": "https://app.buildbuddy.io/invocation/54cae0a6-44c9-41eb-9908-2703b5556572"
     },
     {
       "label": "Four cc_library call sites on 0.2.28",
       "url": "https://app.buildbuddy.io/invocation/8c3bc032-ec66-454f-893e-26fc92eb054f"
     },
     {
       "label": "Released-root selection after typing the private action provider",
       "url": "https://app.buildbuddy.io/invocation/1d5b331b-41cb-4952-b552-3ee56fe39b77"
     },
     {
       "label": "Nested callback on Skylib #641: matching and mismatching attributes",
       "url": "https://app.buildbuddy.io/invocation/fb3a84d7-fba1-4f13-be56-e5f9987dca7d"
     },
     {
       "label": "Held staging branch with the release companion and checker pin",
       "url": "https://github.com/tamird/hermetic-llvm/compare/a81a02d0b3dd5b1d7c28c1ba66cb6760104ece0a...a464f1b95840a07c705f0fd9d2eacd7fa7e83cbd"
     },
     {
       "label": "All eight workflow selections with the release companion",
       "url": "https://app.buildbuddy.io/invocation/e33b1d38-00ad-4b69-9b36-ca79d6a50c8d"
     },
     {
       "label": "Release companion catches the malformed analysis-test call",
       "url": "https://app.buildbuddy.io/invocation/16b35af4-3261-46c9-85ab-c2310f6b9e09"
     },
     {
       "label": "Staged glibc header check",
       "url": "https://github.com/tamird/hermetic-llvm/commit/f1def9733632290b4f18cdf7d2e5bb30fc36ad03"
     },
     {
       "label": "Released Skylib and the native glibc test",
       "url": "https://app.buildbuddy.io/invocation/b433182c-85c5-4d40-9219-11f3bcbf7f59"
     },
     {
       "label": "Staged LLVM example with proposed Skylib",
       "url": "https://app.buildbuddy.io/invocation/01d16171-a646-42e9-a0ad-325658d1de59"
     },
     {
       "label": "Checking header presence leaves the iterable type unknown",
       "url": "https://app.buildbuddy.io/invocation/1ef1c1dd-7a4b-4dea-936a-12933c4dc181"
     },
     {
       "label": "Staged sh_binary resolution and malformed srcs control",
       "url": "https://github.com/tamird/sty/commit/321c4b0707b749e5dee94bee09b015cb996304af"
     },
     {
       "label": "Parent comparison at all 25 previously diagnosed sites",
       "url": "https://app.buildbuddy.io/invocation/58baff24-a19e-475f-9d2f-4cfaab03d7e7"
     },
     {
       "label": "Python dictionary mutation regression",
       "url": "https://app.buildbuddy.io/invocation/6be44014-f7f6-45fe-adf7-20c12f2b6e43"
     },
     {
       "label": "List overload inference",
       "url": "https://app.buildbuddy.io/invocation/54252933-7b1d-4076-82fe-a76801d7f119"
     },
     {
       "label": "Selector annotations and invalid integer control",
       "url": "https://app.buildbuddy.io/invocation/197f1796-e5a6-4378-9d0a-794bada7d23b"
     },
     {
       "label": "Integrated checker with the example’s CI options",
       "url": "https://app.buildbuddy.io/invocation/a6a9cd6e-499c-41fa-a936-03b55178bc7c"
     },
     {
       "label": "Released Skylib and #641 with identical stub settings",
       "url": "https://app.buildbuddy.io/invocation/5f0ba526-ea75-456c-8c96-5ecd64ac207b"
     },
     {
       "label": "Current staged fork revision; not the public PR head",
       "url": "https://github.com/tamird/hermetic-llvm/commit/1a621a753f0d9045e44d292a6eb2fc43e6fc0eca"
     },
     {
       "label": "Qualified fork-only source",
       "url": "https://github.com/tamird/hermetic-llvm/commit/04e6c993213d6fd945747b35d1348f1aafd93bab"
     },
     {
       "label": "Released/proposed root checks and actual native directory caller",
       "url": "https://app.buildbuddy.io/invocation/5ac67927-5065-4014-9249-3116778d175b"
     },
     {
       "label": "Corrected example contexts: only six header_order errors remain",
       "url": "https://app.buildbuddy.io/invocation/05bd990b-91cc-4603-b2d6-c0d30025793e"
     },
     {
       "label": "Four real FDO and LLVM coverage tests",
       "url": "https://app.buildbuddy.io/invocation/5f6957a5-15bf-4761-97f7-b5c8d985c169"
     },
     {
       "label": "Released versus actual Skylib #641 example comparison",
       "url": "https://app.buildbuddy.io/invocation/26960f0b-5455-492a-ba1c-c75d0a0e7dbf"
     },
     {
       "label": "Historical public workflow qualification",
       "url": "https://app.buildbuddy.io/invocation/dd978d27-6ff9-436d-8925-6e9e5afc8737"
     },
     {
       "label": "Historical proposed-dependency example: six remaining header_order errors",
       "url": "https://app.buildbuddy.io/invocation/cf2b9285-1a71-4b0d-9892-9597a057de73"
     },
     {
       "label": "Repository-sensitive native sh_binary binding",
       "url": "https://app.buildbuddy.io/invocation/41369a4a-802f-4ecc-8b63-62a6c5d21c6a"
     },
     {
       "label": "Identical build-language metadata despite repository-specific autoload",
       "url": "https://app.buildbuddy.io/invocation/1af6b439-fb84-4dba-8004-0c156d2dc59a"
     },
     {
       "label": "Published attr.license semantics fix",
       "url": "https://github.com/tamird/sty/commit/2a68ef824732311b8d58862939e8343a6b698034"
     },
     {
       "label": "Published checker: all native tests",
       "url": "https://app.buildbuddy.io/invocation/0d8b5663-12be-43c1-bca5-b6f2ec88e6ac"
     },
     {
       "label": "Held fallback factory change: actual LLVM controls",
       "url": "https://app.buildbuddy.io/invocation/230baf22-2e5a-47d8-a17f-68b994c10a9e"
     },
     {
       "label": "Published 2a68ef8: saved LLVM diagnostics; outer assertion mismatch",
       "url": "https://app.buildbuddy.io/invocation/7680d386-4173-4d2f-929f-74cea053b8c4"
     },
     {
       "label": "Published mechanical rebase; public draft",
       "url": "https://github.com/tamird/hermetic-llvm/commit/a81a02d0b3dd5b1d7c28c1ba66cb6760104ece0a"
     },
     {
       "label": "Personal pin-only staging; not public PR head",
       "url": "https://github.com/tamird/hermetic-llvm/commit/484ccfe296d2c763e414538aca866426bfe499b4"
     },
     {
       "label": "All eight staged workflow selections; released/proposed root strict pass",
       "url": "https://app.buildbuddy.io/invocation/801b06ab-30d8-4727-8aef-5c1b6ded9c3e"
     },
     {
       "label": "Released/typed Skylib and rules_cc example matrix",
       "url": "https://app.buildbuddy.io/invocation/83a15d21-bab8-4ca4-973f-7781761de866"
     },
     {
       "label": "Only the released rules_cc 0.2.29 comparison is valid",
       "url": "https://app.buildbuddy.io/invocation/3b538ebf-c40e-402a-ab72-99b75809a8a8"
     },
     {
       "label": "Isolated initializer annotation leaves the same four errors",
       "url": "https://app.buildbuddy.io/invocation/6b1d67c6-33a6-4dd2-8a04-17f2f8b6fd96"
     },
     {
       "label": "Actual staged rules_cc dependency leaves the same four errors",
       "url": "https://app.buildbuddy.io/invocation/7772a106-1e52-4b8b-adc5-c1a70dbc1abd"
     },
     {
       "label": "Native default and explicitly supplied CcInfo contexts differ",
       "url": "https://app.buildbuddy.io/invocation/49c0e9e3-e651-4ba9-b555-3a9184b5684b"
     },
     {
       "label": "Configured glibc target: native test passes, 2,855 direct headers",
       "url": "https://app.buildbuddy.io/invocation/a2d6df72-9d6c-4f9c-ae73-b4cf12702387"
     },
     {
       "label": "Released cc_library rejects malformed srcs at the same caller",
       "url": "https://app.buildbuddy.io/invocation/61a8167f-27b5-489a-bc30-5e834345b17e"
     },
     {
       "label": "Staged Sty 52f0274: named attrs copied on factory entry",
       "url": "https://app.buildbuddy.io/invocation/9f6b775c-afc3-4f3f-b292-f8e5be900dce"
     }
   ]
 },
 {
   "name": "apple_support",
   "nextAction": "Associate the selected producer with the configured consumer and execution group, then check its source when consumer analysis fails.",
   "repo": "bazelbuild/apple_support",
   "number": 668,
   "head": "7173262d16db41fe32577f6add2d1826541e7768",
   "draft": true,
   "summary": "Public #668 remains a conflicting draft. Native probes distinguish selected internal/external lipo producers, but a bad production Darwin consumer aborts before an aspect can emit its context; selected-producer source checking remains necessary.",
   "checks": "Personal dd19fbb on upstream cccfb739 and Sty 89a5b1f checks 44 strict files with the same two lipo non-static-type errors; advisory covers all 63 requested roots and 73 total files. This staging qualification is separate from public #668’s original workflow results.",
   "followup": "The published checker accepts external registrations exposing LipoInfo or integer 42 at the same label; its companion rejects a wrong in-repo producer return. The investigation can now prove direct external producer results once the graph is prepared. Connecting that proof to the actually selected implementation remains unresolved; the toolchain type declares no provider-field schema and the label-keyed protocol prototype cannot establish arbitrary external selection. Native Bazel probes establish configured selection and distinguish the same exec-group case; connecting those facts to Sty’s lookup remains separate work. Personal staging dd19fbb preserves upstream cccfb739’s removal of the legacy Apple toolchain and moves its annotations into setup.bzl. It is published only on prep/current-apple-contracts; #668 remains at 7173262 and no amendment approval is requested. Native selected labels plus query ruleClassInfo.originKey distinguish same-named internal and external rules, including canonical renamed @@sty_tools+//:other.bzl. A generic wildcard aspect emits contexts for absent/good/bad Linux configurations. On the real Darwin split with the production rule and a small binary, good registration emits context; external lipo_info=42 aborts base analysis at lib/lipo.bzl:68 before the aspect reports. --allow_analysis_failures still yields no context artifact. The original Bazel 9.3.3 cquery fixture omits the within-group type association: registration swaps change native assignments while text edges and configuredRuleInput label/checksum pairs stay identical. Additional Bazel 9.3.0 probes show --toolchain_resolution_debug supplies the correct mappings under failed analysis. A single fastbuild/opt build selects opposite assignments on identical platforms, but selected-platform messages omit the consumer label, configuration checksum and execution-group name. The remaining discovery question asks for a structured result keyed by those identities. Closed Bazel #6015 concerns provider validation, a separate dependency; obtaining selections alone does not declare the lipo field contract. No #668 amendment is qualified.",
   "dependencies": [
     [
       "Skylib #641",
       "https://github.com/bazelbuild/bazel-skylib/pull/641"
     ],
     [
       "rules_cc #940",
       "https://github.com/bazelbuild/rules_cc/pull/940"
     ]
   ],
   "evidence": [
     {
       "label": "Latest upstream/rules_cc 0.2.29 strict and advisory probe",
       "url": "https://app.buildbuddy.io/invocation/dec13dd4-1f22-4704-932a-adf0063a3b91"
     },
     {
       "label": "Same strict failures on the published PR/checker",
       "url": "https://app.buildbuddy.io/invocation/89973035-2b94-4667-af79-81cb12470e46"
     },
     {
       "label": "Registration negative control: LipoInfo versus integer42",
       "url": "https://app.buildbuddy.io/invocation/92069c12-427e-4c79-a875-531b8e0ff9aa"
     },
     {
       "label": "Prepared external producer graph exposes typed callback results",
       "url": "https://app.buildbuddy.io/invocation/75ae0fe8-b451-472f-a5a0-c31d90389ebc"
     },
     {
       "label": "Label-keyed structural opt-in: prototype only",
       "url": "https://app.buildbuddy.io/invocation/d8fbe8b9-1ebe-4fc1-bbf9-5f47385fbaff"
     },
     {
       "label": "Historical bb64d86f candidate: unchanged strict failures",
       "url": "https://app.buildbuddy.io/invocation/ef607d28-2763-422d-a5c1-808f42805042"
     },
     {
       "label": "Published PR head",
       "url": "https://github.com/tamird/apple_support/commit/7173262d16db41fe32577f6add2d1826541e7768"
     },
     {
       "label": "Native configured toolchain selection",
       "url": "https://app.buildbuddy.io/invocation/6587a04d-03a8-4203-9fec-42196fc26952"
     },
     {
       "label": "Native selection with same exec-group disambiguation",
       "url": "https://app.buildbuddy.io/invocation/46caa74d-27c7-4490-9087-6f21d63e987c"
     },
     {
       "label": "Personal staging preserves upstream toolchain removal; not PR head",
       "url": "https://github.com/tamird/apple_support/commit/dd19fbbfa75d80643da5cc839daa64b49fdc9f95"
     },
     {
       "label": "Current staging: 44 strict files, same two lipo errors",
       "url": "https://app.buildbuddy.io/invocation/9a08c32e-8fb0-4826-aeff-ee0a51a3899b"
     },
     {
       "label": "Native selected label and originKey distinguish internal/external rules",
       "url": "https://app.buildbuddy.io/invocation/326d4091-565c-40e8-aaba-5a8ef0391818"
     },
     {
       "label": "Generic wildcard aspect on absent/good/bad Linux configurations",
       "url": "https://app.buildbuddy.io/invocation/cac7a3b9-10b4-4d7c-a4a3-d5bf6df38f5b"
     },
     {
       "label": "Production Darwin split: good context, bad producer aborts before aspect",
       "url": "https://app.buildbuddy.io/invocation/2ddacba4-dc60-4754-a320-0347ed9927f4"
     },
     {
       "label": "Allowing analysis failures still produces no context artifact",
       "url": "https://app.buildbuddy.io/invocation/50ef8d1a-3846-46b7-ad2c-721ee6e2bd91"
     },
     {
       "label": "Within-group registration swap: same cquery edges, opposite native assignments",
       "url": "https://app.buildbuddy.io/invocation/d3180dea-d36b-4b51-bb16-82f322c9f44f"
     },
     {
       "label": "Standalone Bazel 9.3.3 configured-toolchain mapping reproduction",
       "url": "https://app.buildbuddy.io/invocation/a6c65c28-15ec-4553-9381-48c52dccc9e8"
     },
     {
       "label": "Bazel 9.3.0 debug mappings match failed-analysis native values",
       "url": "https://app.buildbuddy.io/invocation/25229dd7-550d-409b-8c16-b4d0b0fea550"
     },
     {
       "label": "Bazel 9.3.0 same-consumer fastbuild/opt mapping identity gap",
       "url": "https://app.buildbuddy.io/invocation/8fb3ee37-8f95-479e-8b5c-721332454f80"
     },
     {
       "label": "Closed provider-validation request; separate from selection discovery",
       "url": "https://github.com/bazelbuild/bazel/issues/6015"
     }
   ]
 },
 {
  "name": "with_cfg.bzl",
  "nextAction": "Review the replacement three-commit settings amendment on the corrected checker before updating #269.",
  "repo": "fmeum/with_cfg.bzl",
  "number": 269,
  "head": "406c151afa58f0819383c5b71a8ffaf917794363",
  "draft": true,
  "summary": "Selector kind, callback composition, overload and configuration contracts.",
  "checks": "Replacement 18a4c06 on released Skylib 1.8.2 and exact checker 3fee40d passes strict selections of 20 root files and three examples and canonical formatter. Advisory: 2,423 root errors/five warnings; 270 example errors/zero warnings. Runtime default/override and invalid-value controls remain valid.",
  "followup": "The withdrawn b64d536/1b5525e pair remains held history. Replacement 18a4c06 changes only the workflow checker pin within the same three-commit source amendment. Corrected checker 3fee40d passes ten native Sty targets and matched rules_cc/rules_rs strict selections, removes the three verified provider false positives, and is integrated on main as 680abd0. Public #269 remains a draft at 406c151a; the amendment is not delivered.",
  "dependencies": [],
  "evidence": [
    {
      "label": "Historical two-commit consumer fix; superseded by qualified b64d536",
      "url": "https://github.com/tamird/with_cfg.bzl/compare/406c151afa58f0819383c5b71a8ffaf917794363...48fc488eb267b3fb9a2f64de945dd140ed1cf0f4"
    },
    {
      "label": "bb64d86f workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/ef607d28-2763-422d-a5c1-808f42805042"
    },
    {
      "label": "Published pin-only update",
      "url": "https://github.com/tamird/with_cfg.bzl/commit/406c151afa58f0819383c5b71a8ffaf917794363"
    },
    {
      "label": "Historical 14d05b98 workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/e508d5a7-d78e-4f07-9226-106a535011a7"
    },
    {
      "label": "Earlier published workflow update",
      "url": "https://github.com/tamird/with_cfg.bzl/commit/7628aba59fc362d69d1106ac13bcadd6f64b9b1e"
    },
    {
      "label": "Legal private-default override crashes the old consumer",
      "url": "https://app.buildbuddy.io/invocation/de57a653-1f2f-419b-b906-77c088b5d991"
    },
    {
      "label": "Guard/native controls and typed/released Skylib comparison",
      "url": "https://app.buildbuddy.io/invocation/46130612-94eb-4a88-a1f6-54193c9beb8e"
    },
    {
      "label": "Buildifier on the review consumer fix",
      "url": "https://app.buildbuddy.io/invocation/184961b4-7242-402e-a8db-0086365a6d91"
    },
    {
      "label": "Qualified three-commit amendment; not PR head",
      "url": "https://github.com/tamird/with_cfg.bzl/commit/b64d53691e67bcf39aed7367d49628ebf7f1599b"
    },
    {
      "label": "Released-Skylib exact pair:both strict selections and formatter pass",
      "url": "https://app.buildbuddy.io/invocation/a3056a9e-5ed2-44d9-bfdd-2251bbb5b044"
    },
    {
      "label": "Default/override and absent/int/empty/unset controls; native integration",
      "url": "https://app.buildbuddy.io/invocation/3a1e1156-8c50-4342-945d-33d2efd0dfd3"
    },
    {
      "label": "Review checker:ten canonical Sty targets pass",
      "url": "https://app.buildbuddy.io/invocation/07c0fe7a-5839-4116-92bd-8926d9e8cf0f"
    },
    {
      "label": "Exact Sty review revision; not promoted to main",
      "url": "https://github.com/tamird/sty/commit/1b5525e17c9da26d83e6928490d9c9e30af6c4f9"
    },
    {
      "label": "Held checker:matched adopter increases; strict roots still pass",
      "url": "https://app.buildbuddy.io/invocation/b82d9116-5922-4b58-9a8d-7d7212bcf737"
    },
    {
      "label": "Held prior amendment range-diff",
      "url": "https://tamird.github.io/sty/draft.html?view=table&draft=amendment-ffb02461ad09445dcb0a#pr%3Afmeum%2Fwith_cfg.bzl%3A269"
    },
    {
      "label": "Exact replacement amendment; public PR unchanged",
      "url": "https://github.com/tamird/with_cfg.bzl/commit/18a4c06b988846438ead33f2b8f43d2eeb8610c0"
    },
    {
      "label": "Exact released-Skylib pair:strict20+3/advisory/formatter",
      "url": "https://app.buildbuddy.io/invocation/0f445b7b-3c35-4f99-8220-1b8c486b01ca"
    },
    {
      "label": "Corrected checker:ten native targets pass",
      "url": "https://app.buildbuddy.io/invocation/33ae64ed-ee6c-4d18-a96f-cba4bfe940f2"
    },
    {
      "label": "Matched rules_cc/rules_rs strict and complete advisory comparison",
      "url": "https://app.buildbuddy.io/invocation/a5ee03f0-f2c4-4c96-a13e-49ede3536098"
    },
    {
      "label": "Published main integration of the qualified checker source",
      "url": "https://github.com/tamird/sty/commit/680abd0c46a7a3352ba5b4da0acecb9ad03942b1"
    }
  ],
  "settledReviews": [
    {
      "kind": "amendment",
      "status": "settled",
      "head": "b64d53691e67bcf39aed7367d49628ebf7f1599b",
      "baseHead": "406c151afa58f0819383c5b71a8ffaf917794363",
      "url": "https://github.com/tamird/with_cfg.bzl/commit/b64d53691e67bcf39aed7367d49628ebf7f1599b",
      "title": "Update #269 with the validated settings example",
      "summary": "Held: the workflow pins Sty 1b5525e, which produces verified rules_cc provider false positives. No approval requested until a replacement checker qualifies.",
      "body": "Approve updating [with_cfg #269](https://github.com/fmeum/with_cfg.bzl/pull/269) from `406c151afa58f0819383c5b71a8ffaf917794363` to [b64d53691e](https://github.com/tamird/with_cfg.bzl/commit/b64d53691e67bcf39aed7367d49628ebf7f1599b)? The verified personal branch is `prep/strict-settings-example-20261204`. The public PR remains a draft at the old head.\n\nThis three-commit amendment replaces the held `48fc488` version. A legal override of the private setting default can supply an integer; the previous consumer indexes it as a string and crashes. The shared helper now accepts nonempty string values and rejects absent fields, integers, empty strings and `unset` before indexing. It uses `getattr(..., \"value\", None)` because released Skylib permits constructing BuildSettingInfo without that field. The amendment also requires the executable actually consumed by `transitioned_test`, declares the transition result and adds this settings example to strict checking. The two-file delta is +15/−7.\n\n[Both strict selections pass with released Skylib 1.8.2](https://app.buildbuddy.io/invocation/a3056a9e-5ed2-44d9-bfdd-2251bbb5b044): 20 root files and three examples. Root advisory is unchanged at 2,423 errors and five warnings; example errors decrease from 287 to 270, with zero example warnings. Canonical formatter passes. [Runtime controls and `doubly_transitioned_test` pass](https://app.buildbuddy.io/invocation/3a1e1156-8c50-4342-945d-33d2efd0dfd3), accepting valid defaults/string overrides and rejecting the four invalid cases.\n\nThe workflow pins [Sty review revision 1b5525e17](https://github.com/tamird/sty/commit/1b5525e17c9da26d83e6928490d9c9e30af6c4f9), whose [ten canonical targets pass](https://app.buildbuddy.io/invocation/07c0fe7a-5839-4116-92bd-8926d9e8cf0f). That checker is reachable on its review branch; promotion to Sty main remains held for broader adopter checks. This decision concerns only the exact with_cfg PR amendment, not checker promotion.\n\nThe complete native range-diff retains the published pin commit and adds all three proposed commits:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 7628aba59fc362d69d1106ac13bcadd6f64b9b1e..406c151afa58f0819383c5b71a8ffaf917794363 7628aba59fc362d69d1106ac13bcadd6f64b9b1e..b64d53691e67bcf39aed7367d49628ebf7f1599b\n```\n\n```diff\n1:  406c151 = 1:  406c151 Update the Sty checker to bb64d86f\n-:  ------- > 2:  9f4c03d Require the executable used by transitioned_test\n-:  ------- > 3:  48fc488 Validate setting values before deriving output names\n-:  ------- > 4:  b64d536 Check setting values from released Skylib\n```\n",
      "outcome": "held"
    }
  ],
  "contributorReview": {
    "kind": "amendment",
    "status": "pending",
    "head": "18a4c06b988846438ead33f2b8f43d2eeb8610c0",
    "baseHead": "406c151afa58f0819383c5b71a8ffaf917794363",
    "url": "https://github.com/tamird/with_cfg.bzl/commit/18a4c06b988846438ead33f2b8f43d2eeb8610c0",
    "title": "Update #269 with the corrected checker and settings guard",
    "summary": "Approve the exact replacement three-commit amendment. Released-Skylib strict checks pass on the corrected, integrated checker; the withdrawn pair remains held history.",
    "body": "Approve updating [with_cfg #269](https://github.com/fmeum/with_cfg.bzl/pull/269) from `406c151afa58f0819383c5b71a8ffaf917794363` to [18a4c06b98](https://github.com/tamird/with_cfg.bzl/commit/18a4c06b988846438ead33f2b8f43d2eeb8610c0)? The verified personal branch is `prep/strict-settings-reviewed-20261204`. The public PR remains a draft at the old head.\n\nThis replaces the withdrawn `b64d536` proposal. The same three commits validate setting values before indexing, require the executable consumed by `transitioned_test`, declare the transition result and enroll the settings example in strict checking. Valid defaults/string overrides pass; absent fields, integers, empty strings and `unset` are rejected. [The native integration and invalid-value controls remain valid](https://app.buildbuddy.io/invocation/3a1e1156-8c50-4342-945d-33d2efd0dfd3). Only the checker pin changes relative to the withdrawn candidate.\n\nThe workflow now pins [qualified Sty source 3fee40ddc](https://github.com/tamird/sty/commit/3fee40ddce614d92a8733c14e50470d190e8290c), integrated on [Sty main as 680abd0c4](https://github.com/tamird/sty/commit/680abd0c46a7a3352ba5b4da0acecb9ad03942b1). The main integration has the identical product source. [All ten native targets pass on the qualified source](https://app.buildbuddy.io/invocation/33ae64ed-ee6c-4d18-a96f-cba4bfe940f2). The former `1b5525e` checker remains withdrawn: the replacement removes its three verified provider false positives, including unconditionally stored initializer fields and `CcInfo().linking_context`. Guarded opaque `**kwargs` succeeds while an unprotected field read still warns.\n\n[Matched rules_cc and rules_rs strict selections pass](https://app.buildbuddy.io/invocation/a5ee03f0-f2c4-4c96-a13e-49ede3536098). Advisory changes are measured separately: rules_cc 38,049→37,939 (+78/−188 findings), rules_rs root 8,604→8,598 (+23/−29), fixtures 315→313 (+1/−3). These are diagnostic differences, not a claim that every added or removed finding is a false positive.\n\n[Exact replacement with_cfg actions and canonical formatter pass on released Skylib 1.8.2](https://app.buildbuddy.io/invocation/0f445b7b-3c35-4f99-8220-1b8c486b01ca): strict 20 root files and three examples; advisory 2,423 root errors/five warnings and 270 example errors/zero warnings. The source/runtime evidence is retained; no community PR update has been made.\n\nComplete native range-diff from the public PR:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 7628aba59fc362d69d1106ac13bcadd6f64b9b1e..406c151afa58f0819383c5b71a8ffaf917794363 7628aba59fc362d69d1106ac13bcadd6f64b9b1e..18a4c06b988846438ead33f2b8f43d2eeb8610c0\n```\n\n```diff\n1:  406c151 = 1:  406c151 Update the Sty checker to bb64d86f\n-:  ------- > 2:  9f4c03d Require the executable used by transitioned_test\n-:  ------- > 3:  48fc488 Validate setting values before deriving output names\n-:  ------- > 4:  18a4c06 Check setting values from released Skylib\n```\n\nNative comparison with the withdrawn candidate, showing only the checker pin change:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 406c151afa58f0819383c5b71a8ffaf917794363..b64d53691e67bcf39aed7367d49628ebf7f1599b 406c151afa58f0819383c5b71a8ffaf917794363..18a4c06b988846438ead33f2b8f43d2eeb8610c0\n```\n\n```diff\n1:  9f4c03d = 1:  9f4c03d Require the executable used by transitioned_test\n2:  48fc488 = 2:  48fc488 Validate setting values before deriving output names\n3:  b64d536 ! 3:  18a4c06 Check setting values from released Skylib\n    @@ .github/workflows/sty.yaml: jobs:\n              with:\n                persist-credentials: false\n     -      - uses: tamird/sty@bb64d86f857c970d18b73b8255a40106fbf813ce\n    -+      - uses: tamird/sty@1b5525e17c9da26d83e6928490d9c9e30af6c4f9\n    ++      - uses: tamird/sty@3fee40ddce614d92a8733c14e50470d190e8290c\n              with:\n                audit-loads: true\n                advisory-pathspecs: ${{ matrix.advisory }}\n```\n"
  },
  "refinement": {
    "before": {
      "base": "7628aba59fc362d69d1106ac13bcadd6f64b9b1e",
      "head": "406c151afa58f0819383c5b71a8ffaf917794363"
    },
    "after": {
      "base": "7628aba59fc362d69d1106ac13bcadd6f64b9b1e",
      "head": "18a4c06b988846438ead33f2b8f43d2eeb8610c0"
    }
  }
},
 {
  "name": "rules_runfiles_group",
  "nextAction": "Review the source-signature amendment before updating #23; retain the separate IRS repair decision.",
  "repo": "bazel-contrib/rules_runfiles_group",
  "number": 23,
  "head": "29da5d14f03de50f72c0e7323574912bb865b882",
  "draft": true,
  "summary": "Qualified generic lookup signatures move beside their checked implementations without changing runtime bodies or strict enrollment.",
  "checks": "Personal 14e4cdd on Sty 599654c passes the existing strict selections: 32 root and 37 example files. Advisory requests are complete (28 root / 19 example). A wrong name-for-provider assignment is rejected. Historical bb64 results remain separate from this exact qualification.",
  "followup": "The bb64d86f type-contract update remains published. Five observed hosted matrix jobs fail on the rotated IRS URL. The qualified 4d5b74c repair, with unchanged digest and 28 passing Bazel 9.3.3 example tests, now has a separate upstream-submission decision. It is not an amendment to #23; no repair PR has been opened. Personal 14e4cdd is the independently qualified source-signature amendment; it has not updated the public draft.",
  "dependencies": [],
  "evidence": [
    {
      "label": "bb64d86f workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/ef607d28-2763-422d-a5c1-808f42805042"
    },
    {
      "label": "Published pin-only update",
      "url": "https://github.com/tamird/rules_runfiles_group/commit/29da5d14f03de50f72c0e7323574912bb865b882"
    },
    {
      "label": "Historical 14d05b98 workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/3f3eb196-021a-4da7-b375-92bc34aea1da"
    },
    {
      "label": "Earlier published workflow update",
      "url": "https://github.com/tamird/rules_runfiles_group/commit/b0f9531391d6683b7a1c0fbc66f16e0b9bfdde88"
    },
    {
      "label": "Fork-only stable Form 1040 URL fix",
      "url": "https://github.com/tamird/rules_runfiles_group/commit/4d5b74c7aa2def7af0a14e4e76f2d8b42ac7fff7"
    },
    {
      "label": "All 28 example tests on the URL fix",
      "url": "https://app.buildbuddy.io/invocation/0cafed2f-d524-4e2e-a63a-d5b40786f455"
    },
    {
      "label": "Review the separate Form 1040 submission decision",
      "url": "https://tamird.github.io/sty/?view=table#investigation%3Acommunity-runfiles-archived-1040"
    },
    {
      "label": "Qualified lookup-signature amendment; public PR unchanged",
      "url": "https://github.com/tamird/rules_runfiles_group/commit/14e4cddc985181a0f1f0bc5d8f63248fa2779272"
    },
    {
      "label": "Exact workflow selections and rejected payload mutation",
      "url": "https://app.buildbuddy.io/invocation/51e2cafe-296e-41a7-a544-8cf1249cb79d"
    }
  ],
  "contributorReview": {
    "kind": "amendment",
    "status": "pending",
    "head": "14e4cddc985181a0f1f0bc5d8f63248fa2779272",
    "baseHead": "29da5d14f03de50f72c0e7323574912bb865b882",
    "url": "https://github.com/tamird/rules_runfiles_group/commit/14e4cddc985181a0f1f0bc5d8f63248fa2779272",
    "title": "Update #23 with generic lookup signatures in source",
    "summary": "Approve the exact added commit: move two generic signatures into checked implementations and pin published Sty 599654c. The IRS repair is a separate decision.",
    "body": "Approve updating [rules_runfiles_group #23](https://github.com/bazel-contrib/rules_runfiles_group/pull/23) from `29da5d14f` to [14e4cddc98](https://github.com/tamird/rules_runfiles_group/commit/14e4cddc985181a0f1f0bc5d8f63248fa2779272)? Keep the PR as a draft. The exact personal branch `prep/typed-group-name-lookups` is published; the public PR remains unchanged.\n\nThe added commit moves the generic signatures for `group_names` and `index_by_name_str` from `names.bzli` to their implementations in `names.bzl`. Both the bounded name type and partial-provider payload remain typed. Shared schemas stay in the companion; runtime bodies are unchanged. The workflow pin changes from Sty `bb64d86f` to published `599654c`.\n\n[Exact qualification](https://app.buildbuddy.io/invocation/51e2cafe-296e-41a7-a544-8cf1249cb79d) runs both published workflow selections: 32 root and 37 example strict files pass, with all 28 root and 19 example advisory requests covered. The strict selection is unchanged and already includes `names.bzl`. A subsequent intentionally wrong assignment that stores the name instead of the partial provider is rejected as `invalid-assignment`.\n\nThe separate IRS archive-URL proposal and its held submission decision are unaffected. This amendment does not repair or claim to pass those hosted download jobs.\n\nComplete native range-diff (19 existing commits unchanged) and added commit:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 064cc81704624ca903d9a0e871a04c2dde3ceae9..29da5d14f03de50f72c0e7323574912bb865b882 064cc81704624ca903d9a0e871a04c2dde3ceae9..14e4cddc985181a0f1f0bc5d8f63248fa2779272\n```\n\n```diff\n 1:  fb9942d =  1:  fb9942d Keep each limiter candidate's fields together\n 2:  bdf9a2b =  2:  bdf9a2b Describe runfiles providers and packager callbacks\n 3:  a9ab751 =  3:  a9ab751 Type the example rules that consume the runfiles API\n 4:  501e5bf =  4:  501e5bf Check Starlark implementations with sty\n 5:  b232f02 =  5:  b232f02 Use the sty action to select each workspace's sources\n 6:  46cd567 =  6:  46cd567 Declare concrete provider field types beside their documentation\n 7:  4785e42 =  7:  4785e42 Explain when the remaining type interfaces can move into source\n 8:  7c8a9a2 =  8:  7c8a9a2 Link the source annotation migration conditions\n 9:  ea51bde =  9:  ea51bde Use version tags for the sty workflow\n10:  0f3a7b2 = 10:  0f3a7b2 Use the strict rule group for sty\n11:  4a04f1a = 11:  4a04f1a Update the Starlark checker\n12:  9be4ef8 = 12:  9be4ef8 Update the Sty checker\n13:  d67aade = 13:  d67aade Update the Sty checker\n14:  28fa821 = 14:  28fa821 Refresh sty\n15:  0501509 = 15:  0501509 Update the Sty checker\n16:  4c761c5 = 16:  4c761c5 Update sty to c1f42d68\n17:  4900e8b = 17:  4900e8b Update sty to 43d26607\n18:  b0f9531 = 18:  b0f9531 Update sty to 14d05b98\n19:  29da5d1 = 19:  29da5d1 Update the Sty checker to bb64d86f\n -:  ------- > 20:  14e4cdd Move generic group-name lookup signatures to their implementations\n```\n\n```diff\ncommit 14e4cddc985181a0f1f0bc5d8f63248fa2779272\nAuthor:     Tamir Duberstein <tamird@gmail.com>\nAuthorDate: Fri Dec 4 02:33:38 2026 -0500\nCommit:     Tamir Duberstein <tamird@gmail.com>\nCommitDate: Fri Dec 4 02:33:38 2026 -0500\n\n    Move generic group-name lookup signatures to their implementations\n    \n    Sty can now bind both the name type and the partial-provider payload in a source comment. Put each signature next to the function it checks and remove the duplicate declarations from the companion. The existing strict selection already includes names.bzl.\n\ndiff --git a/.github/workflows/sty.yml b/.github/workflows/sty.yml\nindex 2b0afd7..1179d8e 100644\n--- a/.github/workflows/sty.yml\n+++ b/.github/workflows/sty.yml\n@@ -21,7 +21,7 @@ jobs:\n         uses: actions/checkout@v4\n         with:\n           persist-credentials: false\n-      - uses: tamird/sty@bb64d86f857c970d18b73b8255a40106fbf813ce\n+      - uses: tamird/sty@599654cb8f48752386c08e0b0fe1e8b586405c15\n         with:\n           audit-loads: true\n           bazel-version: '9.3.0'\n@@ -39,7 +39,7 @@ jobs:\n             runfiles_group/private/providers/runfiles_group_info.bzl\n       - name: Check example workspace\n         if: ${{ !cancelled() && steps.checkout.outcome == 'success' }}\n-        uses: tamird/sty@bb64d86f857c970d18b73b8255a40106fbf813ce\n+        uses: tamird/sty@599654cb8f48752386c08e0b0fe1e8b586405c15\n         with:\n           artifact-name: sty-example\n           advisory-pathspecs: '*.bzl'\ndiff --git a/runfiles_group/private/lib/names.bzl b/runfiles_group/private/lib/names.bzl\nindex 1516169..8f29363 100644\n--- a/runfiles_group/private/lib/names.bzl\n+++ b/runfiles_group/private/lib/names.bzl\n@@ -71,6 +71,7 @@ def described_name(name):\n     return repr(name)\n \n def group_names(resolved):\n+    # type: [N: Label | str, T](_Resolved[N, T]) -> list[str]\n     \"\"\"Returns the group names of a resolved group set, as sorted strings.\n \n     Args:\n@@ -83,6 +84,7 @@ def group_names(resolved):\n     return sorted_name_strs(resolved.by_name)\n \n def index_by_name_str(resolved):\n+    # type: [N: Label | str, T](_Resolved[N, T]) -> dict[str, RunfilesGroupPartialInfo[T]]\n     \"\"\"Indexes a resolved group set by canonical name string.\n \n     Useful for a packager whose user-facing configuration names groups as strings:\ndiff --git a/runfiles_group/private/lib/names.bzli b/runfiles_group/private/lib/names.bzli\nindex 28cd6ae..5035647 100644\n--- a/runfiles_group/private/lib/names.bzli\n+++ b/runfiles_group/private/lib/names.bzli\n@@ -1,9 +1,5 @@\n \"\"\"Group names and values carrying one.\"\"\"\n \n-# TODO(https://github.com/tamird/sty/blob/sty-action-v0.2.0/docs/type-interfaces.md#L141-L142):\n-# Move the lookup signatures into source when comments can bind the\n-# name and handle types in the resolved group index and its result.\n-\n load(\"//runfiles_group/private/providers:runfiles_group_partial_info.bzl\", \"RunfilesGroupPartialInfo\")\n \n class _Named(Protocol):\n@@ -15,7 +11,3 @@ type SortKey = tuple[Literal[0], Label] | tuple[Literal[1], str]\n type _Resolved[N: Label | str, T] = struct[{\n     \"by_name\": Mapping[N, RunfilesGroupPartialInfo[T]],\n }, ...]\n-\n-def group_names[N: Label | str, T](resolved: _Resolved[N, T]) -> list[str]: ...\n-\n-def index_by_name_str[N: Label | str, T](resolved: _Resolved[N, T]) -> dict[str, RunfilesGroupPartialInfo[T]]: ...\n```\n"
  },
  "refinement": {
    "before": {
      "base": "064cc81704624ca903d9a0e871a04c2dde3ceae9",
      "head": "29da5d14f03de50f72c0e7323574912bb865b882"
    },
    "after": {
      "base": "064cc81704624ca903d9a0e871a04c2dde3ceae9",
      "head": "14e4cddc985181a0f1f0bc5d8f63248fa2779272"
    }
  }
},
 {
  "name": "rules_rs",
  "nextAction": "Review the qualified provisioning-helper amendment before updating #306.",
  "repo": "hermeticbuild/rules_rs",
  "number": 306,
  "head": "72266f6c6763c08ec4dca4be602f70e5141fe038",
  "draft": true,
  "summary": "Crate selection, generated Cargo workspaces, repository generation and Rust toolchain contracts.",
  "checks": "RBE bb64d86f: 36 root and four fixture files pass with zero errors (three root warnings). Advisory covers all 84 root requests across 92 files (8,608 errors) and all nine fixture requests across ten files (315 errors). All 21 affected native tests pass. Canonical buildifier reports 145 warnings on source lines already present upstream, with no formatting differences.",
  "followup": "The mechanical refresh onto upstream 5f05a92 and qualified Sty pin is published at 72266f6. The PR remains a draft and GitHub reports it mergeable. Hosted CI finished with all 11 checks passing; RBE results are separate. The rebase keeps upstream’s TOML decoder and the existing typed Cargo helper. A separate qualified fork amendment types the rules_rust provisioning callback and adds it to strict checking. Public #306 remains unchanged.",
  "dependencies": [],
  "evidence": [
    {
      "label": "bb64d86f full workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/a0cf8c7f-c117-4cd9-bea8-30c44d367fa6"
    },
    {
      "label": "21 affected native tests",
      "url": "https://app.buildbuddy.io/invocation/68dbf162-b80b-475b-a33e-a084b0ad35f0"
    },
    {
      "label": "Canonical formatter: inherited warnings, no format differences",
      "url": "https://app.buildbuddy.io/invocation/45f29c95-76c8-43a3-8724-d6b96ff1a644"
    },
    {
      "label": "Published mechanical refresh",
      "url": "https://github.com/tamird/rules_rs/commit/72266f6c6763c08ec4dca4be602f70e5141fe038"
    },
    {
      "label": "Historical 14d05b98 workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/e50f7cbe-1644-47a6-ab44-9586d1b518c7"
    },
    {
      "label": "Qualified provisioning-helper amendment; not PR head",
      "url": "https://github.com/tamird/rules_rs/commit/8ed03e974065eb25d1d912772f1c8e204cb7eac4"
    },
    {
      "label": "Expanded strict check:37files clean; formatter separately nonzero",
      "url": "https://app.buildbuddy.io/invocation/7bd474be-f739-4662-9bb4-a77f966dd69e"
    },
    {
      "label": "Matched formatter:146 inherited lint lines, no format differences",
      "url": "https://app.buildbuddy.io/invocation/ce43cb1c-2ffc-4c1f-97f7-8cd2a1fc9b18"
    }
  ],
  "contributorReview": {
    "kind": "amendment",
    "status": "pending",
    "head": "8ed03e974065eb25d1d912772f1c8e204cb7eac4",
    "baseHead": "72266f6c6763c08ec4dca4be602f70e5141fe038",
    "url": "https://github.com/tamird/rules_rs/commit/8ed03e974065eb25d1d912772f1c8e204cb7eac4",
    "title": "Update #306 with the provisioning-helper contract",
    "summary": "Approve one callback return annotation and its strict workflow enrollment. The 37-file strict check passes; 146 inherited formatter lint lines remain unchanged.",
    "body": "Approve updating [rules_rs #306](https://github.com/hermeticbuild/rules_rs/pull/306) from `72266f6c6763c08ec4dca4be602f70e5141fe038` to [8ed03e9740](https://github.com/tamird/rules_rs/commit/8ed03e974065eb25d1d912772f1c8e204cb7eac4)? The verified personal branch is `prep/check-rules-rust-provisioning-20261204`. The PR remains a draft at the old head.\n\nThe added commit declares `_rules_rust_impl`’s existing `extension_metadata` return and includes `rs/rules_rust.bzl` in the strict workflow. These are two added lines across two files; runtime behavior is unchanged. The helper’s three errors become zero on both the pinned and current checker. [The real `@rules_rust//rust:defs.bzl` fetch passes](https://app.buildbuddy.io/invocation/c25ed256-a784-4b98-b659-c189383e59bc).\n\n[The expanded strict root selection passes](https://app.buildbuddy.io/invocation/7bd474be-f739-4662-9bb4-a77f966dd69e): 37 files, 118 dependencies, zero errors and three inherited warnings. The subsequent whole-repository formatter exits nonzero. [A matched formatter comparison](https://app.buildbuddy.io/invocation/ce43cb1c-2ffc-4c1f-97f7-8cd2a1fc9b18) confirms 146 identical inherited lint lines and no formatting differences; this is a caveat, not a formatter pass.\n\nThe cumulative native range-diff retains the published pin commit and adds the helper change:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 9ca4f1ea8725c9b30cbe02d12a483bf45ea9d137..72266f6c6763c08ec4dca4be602f70e5141fe038 9ca4f1ea8725c9b30cbe02d12a483bf45ea9d137..8ed03e974065eb25d1d912772f1c8e204cb7eac4\n```\n\n```diff\n1:  72266f6 = 1:  72266f6 Update sty to bb64d86f\n-:  ------- > 2:  8ed03e9 test: type-check the rules_rust provisioning extension\n```\n\nThe added native commit:\n\n```diff\ncommit 8ed03e974065eb25d1d912772f1c8e204cb7eac4\nAuthor:     Tamir Duberstein <tamird@gmail.com>\nAuthorDate: Thu Dec 3 22:23:32 2026 -0500\nCommit:     Tamir Duberstein <tamird@gmail.com>\nCommitDate: Thu Dec 3 22:23:32 2026 -0500\n\n    test: type-check the rules_rust provisioning extension\n    \n    Declare the extension metadata returned by the callback and include the file in the strict check alongside the other rules_rust extensions.\n\ndiff --git a/.github/workflows/sty.yaml b/.github/workflows/sty.yaml\nindex a3f282f..58a14f0 100644\n--- a/.github/workflows/sty.yaml\n+++ b/.github/workflows/sty.yaml\n@@ -76,6 +76,7 @@ jobs:\n             rs/toolchains/declare_bindgen_toolchains.bzl\n             rs/toolchains/toolchain_config.bzl\n             rs/toolchains/toolchain_utils.bzl\n+            rs/rules_rust.bzl\n             rs/rules_rust_reexported_extensions.bzl\n             rs/rules_rust_prost.bzl\n             rs/rules_rust_pyo3.bzl\ndiff --git a/rs/rules_rust.bzl b/rs/rules_rust.bzl\nindex b77fac0..fbfb3fe 100644\n--- a/rs/rules_rust.bzl\n+++ b/rs/rules_rust.bzl\n@@ -16,6 +16,7 @@ _patch = tag_class(\n )\n \n def _rules_rust_impl(mctx):\n+    # type: (...) -> extension_metadata\n     patches = []\n     strip_values = set()\n \n```\n"
  },
  "refinement": {
    "before": {
      "base": "9ca4f1ea8725c9b30cbe02d12a483bf45ea9d137",
      "head": "72266f6c6763c08ec4dca4be602f70e5141fe038"
    },
    "after": {
      "base": "9ca4f1ea8725c9b30cbe02d12a483bf45ea9d137",
      "head": "8ed03e974065eb25d1d912772f1c8e204cb7eac4"
    }
  }
},
 {
  "name": "bazel_features",
  "nextAction": "Review the archive-isolation amendment; retain helper annotations as a separate follow-on.",
  "repo": "bazel-contrib/bazel_features",
  "number": 158,
  "head": "3e73d9226aa2989eed66e54ab412b2a2a9991426",
  "draft": false,
  "summary": "Qualified archive-isolation fix keeps analyzer-only stubs out of ordinary module resolution while preserving standalone Sty and Bazel 6 compatibility.",
  "checks": "The actual published workflow pin bb64d86f and current 680abd0 both pass strict checking on 10 root inputs plus one interface. Complete advisory JSON is unchanged: 64 root errors/one warning, 22 BCR errors. Native root 9 and BCR 6/7 tests pass even with the archive unavailable; real stub fetches and legacy 6 tests pass. Pinned buildifier 8.0.1 passes.",
  "followup": "Public #158 remains ready at 3e73d922. New 769a458 registers the same immutable archive through a dev-only module extension; its apparent repository name is unchanged. Direct use_repo_rule is unavailable on supported Bazel 6. The prior 00dabff five-helper amendment is retained as follow-on, with its original native range and qualification. On current 680 its 1 root / 17 BCR errors remain unchanged when combined with this dependency fix.",
  "dependencies": [],
  "evidence": [
    {
      "label": "Exact revised action on checker 2a68ef8",
      "url": "https://app.buildbuddy.io/invocation/434da933-215a-46b6-95f6-3d72284b3546"
    },
    {
      "label": "Same-checker parent control",
      "url": "https://app.buildbuddy.io/invocation/8721fc94-be95-4381-bfc8-8025ee9f635d"
    },
    {
      "label": "Bad integer version negative control",
      "url": "https://app.buildbuddy.io/invocation/816ce9d9-7c30-4e73-91d6-ab4c9ca12b0b"
    },
    {
      "label": "Conditional typed-Skylib six-helper scenario; outside candidate",
      "url": "https://app.buildbuddy.io/invocation/56cd9216-0247-4918-8655-9097cd575a3a"
    },
    {
      "label": "Historical bb64d86f workflow qualification",
      "url": "https://app.buildbuddy.io/invocation/8d72f3a0-1509-4d5d-bb90-c83a33ae12eb"
    },
    {
      "label": "Current published PR head",
      "url": "https://github.com/tamird/bazel_features/commit/3e73d9226aa2989eed66e54ab412b2a2a9991426"
    },
    {
      "label": "Historical 14d05b98 qualification",
      "url": "https://app.buildbuddy.io/invocation/fd8a4ebc-dc39-486a-bd33-a252767c94eb"
    },
    {
      "label": "Qualified archive-isolation commit; public PR unchanged",
      "url": "https://github.com/tamird/bazel_features/commit/769a458d1ade3ca14bd3e6f4fba75249e02a8aac"
    },
    {
      "label": "Native unavailable/recovered archive controls and canonical formatter",
      "url": "https://app.buildbuddy.io/invocation/d4162a6d-8b51-47ab-ba30-462abcc1c681"
    },
    {
      "label": "Standalone public/current checker actions; raw diagnostics unchanged",
      "url": "https://app.buildbuddy.io/invocation/0d988468-2897-4e61-8710-893bce9da23f"
    },
    {
      "label": "Held prior amendment range-diff",
      "url": "https://tamird.github.io/sty/draft.html?view=table&draft=amendment-fa6b1856bcbf6beb18a4#pr%3Abazel-contrib%2Fbazel_features%3A158"
    }
  ],
  "refinement": {
    "before": {
      "base": "12a2661296e93b02dc25f105af7176845e82dafa",
      "head": "3e73d9226aa2989eed66e54ab412b2a2a9991426"
    },
    "after": {
      "base": "12a2661296e93b02dc25f105af7176845e82dafa",
      "head": "769a458d1ade3ca14bd3e6f4fba75249e02a8aac"
    }
  },
  "settledReviews": [
    {
      "kind": "amendment",
      "status": "settled",
      "head": "00dabffda5afd281ce23c6baf62c454dc9d2409a",
      "baseHead": "3e73d9226aa2989eed66e54ab412b2a2a9991426",
      "url": "https://github.com/tamird/bazel_features/commit/00dabffda5afd281ce23c6baf62c454dc9d2409a",
      "title": "Update #158 with five typed test helpers",
      "summary": "Retained five-helper follow-on. Review the independent archive-isolation fix first; this original helper range will need a new base after delivery.",
      "body": "Approve updating [bazel_features #158](https://github.com/bazel-contrib/bazel_features/pull/158) from `3e73d9226` to [00dabffda](https://github.com/tamird/bazel_features/commit/00dabffda5afd281ce23c6baf62c454dc9d2409a)? Keep its ready-for-review status. The original eleven commits are unchanged; one added commit types five loading-time helpers and pins published checker source `2a68ef8`.\n\nFour helpers in `test/test.bzl` and the BCR suite helper receive concrete parameter and return signature comments. Function bodies are unchanged.\n\nWith checker `2a68ef8` held constant, the [parent control](https://app.buildbuddy.io/invocation/8721fc94-be95-4381-bfc8-8025ee9f635d) has 64 root and 22 BCR advisory errors. The [exact revised action](https://app.buildbuddy.io/invocation/434da933-215a-46b6-95f6-3d72284b3546) has one root and 17 BCR errors. The strict workflow succeeds in both; the one pre-existing root warning is unchanged. [A bad integer version is rejected](https://app.buildbuddy.io/invocation/816ce9d9-7c30-4e73-91d6-ab4c9ca12b0b).\n\nThe sixth BCR callback, `_is_bzlmod_enabled_test`, stays unannotated because released Skylib leaves a partly unknown return. A [separate conditional scenario](https://app.buildbuddy.io/invocation/56cd9216-0247-4918-8655-9097cd575a3a) uses typed Skylib #641 and removes the project's documented obsolete `modules.as_extension` suppression: all six helpers can then be typed, with zero root/BCR advisory errors. That scenario is outside this five-helper review head.\n\n`git range-diff --no-color --no-dual-color --creation-factor=999 12a2661296e93b02dc25f105af7176845e82dafa..3e73d9226aa2989eed66e54ab412b2a2a9991426 12a2661296e93b02dc25f105af7176845e82dafa..00dabffda5afd281ce23c6baf62c454dc9d2409a`\n\n```diff\n 1:  b4a1d99 =  1:  b4a1d99 Describe version and repository helpers with type comments\n 2:  3d594ab =  2:  3d594ab Check the helpers and their BCR consumer with sty\n 3:  08a8efd =  3:  08a8efd Use release tags for the sty workflow\n 4:  60eab03 =  4:  60eab03 Use the strict rule group for sty\n 5:  f125dda =  5:  f125dda Complete the Sty workflow refresh\n 6:  c4a2668 =  6:  c4a2668 Refresh sty\n 7:  657a891 =  7:  657a891 Update the Sty checker\n 8:  411e75c =  8:  411e75c Update sty to c1f42d68\n 9:  3ebd06b =  9:  3ebd06b Update sty to 43d26607\n10:  bd893b7 = 10:  bd893b7 Update sty to 14d05b98\n11:  3e73d92 = 11:  3e73d92 Update Sty to bb64d86f\n -:  ------- > 12:  00dabff Type the loading-time test helpers\n```\n\n`git show --format= 00dabffda5afd281ce23c6baf62c454dc9d2409a`\n\n```diff\ndiff --git a/.github/workflows/sty.yaml b/.github/workflows/sty.yaml\nindex 9a70885..4d065fc 100644\n--- a/.github/workflows/sty.yaml\n+++ b/.github/workflows/sty.yaml\n@@ -21,7 +21,7 @@ jobs:\n         id: checkout\n         with:\n           persist-credentials: false\n-      - uses: &sty tamird/sty@bb64d86f857c970d18b73b8255a40106fbf813ce\n+      - uses: &sty tamird/sty@2a68ef824732311b8d58862939e8343a6b698034\n         with:\n           advisory-pathspecs: |\n             *.bzl\ndiff --git a/test/bcr_test/test.bzl b/test/bcr_test/test.bzl\nindex 2a47df1..d8ac13a 100644\n--- a/test/bcr_test/test.bzl\n+++ b/test/bcr_test/test.bzl\n@@ -13,6 +13,7 @@ def _is_bzlmod_enabled_test(ctx):\n is_bzlmod_enabled_test = unittest.make(_is_bzlmod_enabled_test)\n \n def bazel_features_test_suite(name):\n+    # type: (str) -> None\n     return unittest.suite(\n         name,\n         is_bzlmod_enabled_test,\ndiff --git a/test/test.bzl b/test/test.bzl\nindex 49f3a24..9979fdf 100644\n--- a/test/test.bzl\n+++ b/test/test.bzl\n@@ -6,19 +6,23 @@ load(\"//private:parse.bzl\", \"parse_version\")\n load(\"//private:util.bzl\", \"BAZEL_VERSION\", \"ge\", \"lt\", \"parse_incompatible_env\")\n \n def _assert_lt(a, b):\n+    # type: (str, str) -> None\n     if parse_version(a) >= parse_version(b):\n         fail(\"expected '{}' to be less than '{}', but was not the case\".format(a, b))\n \n def _assert_eq(a, b):\n+    # type: (str, str) -> None\n     if parse_version(a) != parse_version(b):\n         fail(\"expected '{}' to be equal to '{}', but was not the case\".format(a, b))\n \n def _assert_incompatible_env(value, default, expected):\n+    # type: (str | None, bool, bool) -> None\n     actual = parse_incompatible_env(\"TEST_VAR\", value, default)\n     if actual != expected:\n         fail(\"expected parse_incompatible_env('TEST_VAR', {}, {}) to be {}, got {}\".format(repr(value), default, expected, actual))\n \n def run_test(name):\n+    # type: (str) -> None\n     \"\"\"Performs some loading-time assertions about bazel_features' APIs, and creates a fake test target.\n \n     Args:\n```\n",
      "outcome": "held"
    }
  ],
  "contributorReview": {
    "kind": "amendment",
    "status": "pending",
    "head": "769a458d1ade3ca14bd3e6f4fba75249e02a8aac",
    "baseHead": "3e73d9226aa2989eed66e54ab412b2a2a9991426",
    "url": "https://github.com/tamird/bazel_features/commit/769a458d1ade3ca14bd3e6f4fba75249e02a8aac",
    "title": "Update #158 to fetch analyzer stubs lazily",
    "summary": "Approve the exact archive-isolation fix. Native Bazel 6/7/9 and standalone Sty work with the existing alias; helper annotations remain a separate follow-on.",
    "body": "Approve updating [bazel_features #158](https://github.com/bazel-contrib/bazel_features/pull/158) to [769a458d1a](https://github.com/tamird/bazel_features/commit/769a458d1ade3ca14bd3e6f4fba75249e02a8aac)? The verified personal branch is `prep/lazy-sty-stubs-20261204`, directly above the current public head `3e73d922`. The PR’s ready status and workflow checker pin stay unchanged.\n\nThe analyzer-only archive was a `bazel_dep` with `archive_override` in both root modules. Bazel fetches that archive to read its module manifest during resolution, even for ordinary native tests that do not use Sty. [The unavailable-archive control reproduces the failure before tests run](https://app.buildbuddy.io/invocation/40a2f50c-1d6e-463b-9b46-870eb3f770ad); these original module declarations are identical on the public PR and held helper branch.\n\nThe three-file fix registers the same pinned archive through a dev-only module extension in the existing extensions file. Root and BCR imports retain `@bazel_tools_stubs`. The archive URL, integrity and prefix are unchanged and defined once. A module extension preserves Bazel 6 support; [direct `use_repo_rule` fails on 6.5 while the original BCR test passes](https://app.buildbuddy.io/invocation/6ca31889-376b-4f19-b96f-d11c6ec19af1).\n\n[Exact-source native controls and pinned buildifier 8.0.1 pass](https://app.buildbuddy.io/invocation/d4162a6d-8b51-47ab-ba30-462abcc1c681). Root 9.3.0 and BCR 6.5.0/7.0.2 tests each pass with the archive deliberately unavailable. Explicitly requesting it fails as expected; restoring the real pin fetches it on 6.5/7.1/9.3. The legacy Bazel 6 WORKSPACE test also passes.\n\n[Standalone Sty actions pass](https://app.buildbuddy.io/invocation/0d988468-2897-4e61-8710-893bce9da23f) on both the actual public workflow pin `bb64d86f` and current `680abd0`. Ten root inputs plus one interface pass strict checking. Every advisory JSON record matches the [before controls](https://app.buildbuddy.io/invocation/4a9fb72e-f5ef-406c-b146-0ef9c721b596): root 64 errors/one warning across all 11 requests / 12 checked files; BCR 22 errors across its one request/two checked files.\n\nThe five-helper `00dabff` amendment is a retained follow-on, not part of this commit. On current 680 its 1 root / 17 BCR advisory error results are unchanged by this dependency fix. Approving or delivering this amendment will require rebasing that follow-on onto the new public head.\n\nComplete native range-diff and added commit:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 12a2661296e93b02dc25f105af7176845e82dafa..3e73d9226aa2989eed66e54ab412b2a2a9991426 12a2661296e93b02dc25f105af7176845e82dafa..769a458d1ade3ca14bd3e6f4fba75249e02a8aac\n```\n\n```diff\n 1:  b4a1d99 =  1:  b4a1d99 Describe version and repository helpers with type comments\n 2:  3d594ab =  2:  3d594ab Check the helpers and their BCR consumer with sty\n 3:  08a8efd =  3:  08a8efd Use release tags for the sty workflow\n 4:  60eab03 =  4:  60eab03 Use the strict rule group for sty\n 5:  f125dda =  5:  f125dda Complete the Sty workflow refresh\n 6:  c4a2668 =  6:  c4a2668 Refresh sty\n 7:  657a891 =  7:  657a891 Update the Sty checker\n 8:  411e75c =  8:  411e75c Update sty to c1f42d68\n 9:  3ebd06b =  9:  3ebd06b Update sty to 43d26607\n10:  bd893b7 = 10:  bd893b7 Update sty to 14d05b98\n11:  3e73d92 = 11:  3e73d92 Update Sty to bb64d86f\n -:  ------- > 12:  769a458 fix: fetch analyzer stubs lazily\n```\n\n```diff\ncommit 769a458d1ade3ca14bd3e6f4fba75249e02a8aac\nAuthor:     Tamir Duberstein <tamird@gmail.com>\nAuthorDate: Fri Dec 4 00:44:26 2026 -0500\nCommit:     Tamir Duberstein <tamird@gmail.com>\nCommitDate: Fri Dec 4 00:44:26 2026 -0500\n\n    fix: fetch analyzer stubs lazily\n    \n    Bazel reads overridden module manifests during dependency resolution.\n    The analyzer-only archive could therefore block ordinary tests in the\n    root and BCR workspaces when its download was unavailable.\n    \n    Register the same pinned archive through a dev module extension. This\n    leaves fetching until the repository is used and preserves Bazel 6\n    compatibility. Standalone Sty keeps the existing bazel_tools_stubs\n    repository name.\n\ndiff --git a/MODULE.bazel b/MODULE.bazel\nindex e475e55..cc2bfe6 100644\n--- a/MODULE.bazel\n+++ b/MODULE.bazel\n@@ -13,11 +13,9 @@ bazel_dep(\n     dev_dependency = True,\n )\n \n-bazel_dep(name = \"bazel_tools_stubs\", dev_dependency = True)\n-\n-archive_override(\n-    module_name = \"bazel_tools_stubs\",\n-    integrity = \"sha256-Di3Cuqfw3Amt/k9MFn5WKe128eboG4LZIL0pfYkpjjU=\",\n-    strip_prefix = \"sty-c6fd17ce572ff4ea6bd781d03ab7d1c593a118fe/crates/starpls_bazel/data/bazel_tools\",\n-    urls = [\"https://github.com/tamird/sty/archive/c6fd17ce572ff4ea6bd781d03ab7d1c593a118fe.tar.gz\"],\n+sty_stubs = use_extension(\n+    \"//private:extensions.bzl\",\n+    \"sty_stubs\",\n+    dev_dependency = True,\n )\n+use_repo(sty_stubs, \"bazel_tools_stubs\")\ndiff --git a/private/extensions.bzl b/private/extensions.bzl\nindex 0f61e09..7142143 100644\n--- a/private/extensions.bzl\n+++ b/private/extensions.bzl\n@@ -1,8 +1,22 @@\n \"\"\"Internal module extensions.\"\"\"\n \n load(\"@bazel_skylib//lib:modules.bzl\", \"modules\")\n+load(\"@bazel_tools//tools/build_defs/repo:http.bzl\", \"http_archive\")\n load(\"//private:repos.bzl\", \"bazel_features_repos\")\n \n # TODO(https://github.com/bazelbuild/bazel-skylib/pull/641): Drop this ignore\n # when the selected Skylib release types modules.as_extension.\n version_extension = modules.as_extension(bazel_features_repos)  # ty: ignore[non-static-type]\n+\n+def _sty_stubs_impl(_module_ctx):\n+    # type: (module_ctx) -> None\n+    # Bazel 7.1 requires this older stub package.\n+    http_archive(\n+        name = \"bazel_tools_stubs\",\n+        integrity = \"sha256-Di3Cuqfw3Amt/k9MFn5WKe128eboG4LZIL0pfYkpjjU=\",\n+        strip_prefix = \"sty-c6fd17ce572ff4ea6bd781d03ab7d1c593a118fe/crates/starpls_bazel/data/bazel_tools\",\n+        urls = [\"https://github.com/tamird/sty/archive/c6fd17ce572ff4ea6bd781d03ab7d1c593a118fe.tar.gz\"],\n+    )\n+\n+# Register the analyzer-only archive lazily, including on Bazel 6.\n+sty_stubs = module_extension(implementation = _sty_stubs_impl)\ndiff --git a/test/bcr_test/MODULE.bazel b/test/bcr_test/MODULE.bazel\nindex 762c38f..7e3a89e 100644\n--- a/test/bcr_test/MODULE.bazel\n+++ b/test/bcr_test/MODULE.bazel\n@@ -5,12 +5,9 @@ local_path_override(\n     path = \"../..\",\n )\n \n-bazel_dep(name = \"bazel_tools_stubs\", dev_dependency = True)\n-\n-# Bazel 7.1 requires this older stub package.\n-archive_override(\n-    module_name = \"bazel_tools_stubs\",\n-    integrity = \"sha256-Di3Cuqfw3Amt/k9MFn5WKe128eboG4LZIL0pfYkpjjU=\",\n-    strip_prefix = \"sty-c6fd17ce572ff4ea6bd781d03ab7d1c593a118fe/crates/starpls_bazel/data/bazel_tools\",\n-    urls = [\"https://github.com/tamird/sty/archive/c6fd17ce572ff4ea6bd781d03ab7d1c593a118fe.tar.gz\"],\n+sty_stubs = use_extension(\n+    \"@bazel_features//private:extensions.bzl\",\n+    \"sty_stubs\",\n+    dev_dependency = True,\n )\n+use_repo(sty_stubs, \"bazel_tools_stubs\")\n```\n"
  }
}
];

export const goals = [
  {
    "id": "checker",
    "title": "Build an excellent Bazel Starlark checker",
    "detail": "Use ty for inference and incrementality; qualify real implementations and intentionally incorrect callers."
  },
  {
    "id": "bazel",
    "title": "Improve upstream Bazel type checking",
    "detail": "Reduce discovered gaps to reproducible examples, distinguish host behavior from checker behavior, and prepare evidence-backed feedback."
  },
  {
    "id": "ty",
    "title": "Return general improvements to ty",
    "detail": "Adapt isolated improvements to Python semantics and upstream architecture. Track merged work and avoid duplicating contributions already in review."
  },
  {
    "id": "community",
    "title": "Give community projects complete support",
    "detail": "Prioritize prominent projects with engaged maintainers, especially active #hermeticbuild participants. Keep supported Bazel versions, source annotations, stubs, real callers, and CI consistent."
  },
  {
    "id": "hosts",
    "title": "Make the work reusable by other Starlark hosts",
    "detail": "Keep general inference and Starlark language behavior separate from Bazel APIs and repository discovery. Investigate Buck2 as another host; support is not yet established."
  }
];

export const upstream = [
{
  "id": "shared-overload-argument-context",
  "ref": "prep/shared-overload-argument-context",
  "title": "[ty] Use the shared overload context when checking an argument",
  "state": "Awaiting Tamir review",
  "source": "aa59eb9cf6014801471555316f4d44fb40381428",
  "summary": "Qualified Python fix restores the missing-attribute diagnostic for an int lambda parameter that every matching overload agrees on.",
  "qualifiedBase": "e88203b8bd50cd90c9909fa1179a928bd56b8352",
  "qualifiedHead": "aa59eb9cf6014801471555316f4d44fb40381428",
  "qualifiedCommitCount": 1,
  "qualifiedURL": "https://github.com/tamird/ruff/commit/aa59eb9cf6014801471555316f4d44fb40381428",
  "qualification": {
    "summary": "Exact final core, semantic and IDE units, full Markdown tests, strict Clippy and hooks pass. Separate controls cover distinct ParamSpec keys, both receiver orders, one missing-attribute diagnostic and differing callback contexts.",
    "evidence": [
      {
        "label": "Focused and broad Markdown tests",
        "url": "https://app.buildbuddy.io/invocation/df2f07d9-f081-4d38-8a77-63d58e47de89"
      },
      {
        "label": "Exact final native targets, full mdtest, strict Clippy and hooks",
        "url": "https://app.buildbuddy.io/invocation/8b938484-7d71-44d5-8000-cf18bbfb7177"
      },
      {
        "label": "Distinct ParamSpec keys, receiver orders and contextual diagnostic controls",
        "url": "https://app.buildbuddy.io/invocation/c7baf228-a4ed-4ecd-976f-e2a8bc4ba9bd"
      }
    ]
  },
  "contributorReview": {
    "kind": "proposal",
    "status": "pending",
    "head": "aa59eb9cf6014801471555316f4d44fb40381428",
    "baseHead": "e88203b8bd50cd90c9909fa1179a928bd56b8352",
    "url": "https://github.com/tamird/ruff/commit/aa59eb9cf6014801471555316f4d44fb40381428",
    "title": "Submit shared overload argument-context diagnostic fix",
    "summary": "Approve submitting the exact native commit to astral-sh/ruff. Shared overload context restores the missed lambda attribute diagnostic once.",
    "body": "Approve submitting [aa59eb9cf6](https://github.com/tamird/ruff/commit/aa59eb9cf6014801471555316f4d44fb40381428) to `astral-sh/ruff`? This first proposal is one commit on verified personal branch `prep/shared-overload-argument-context`, based on upstream `e88203b8b`.\n\nBoth matching overloads expect a `Callable[[int], int]`, but upstream misses `value.missing` in `apply(lambda value: value.missing, x)`. Its default inference pass checks the lambda without a parameter type; the speculative passes know the type but discard their diagnostics. The candidate reports the missing attribute once.\n\nWhen every matching overload supplies the same argument context, this change checks the argument once with that context and stores its type under each overload’s lookup key. Different contexts retain the existing speculative path.\n\n[Focused and broad Markdown tests pass](https://app.buildbuddy.io/invocation/df2f07d9-f081-4d38-8a77-63d58e47de89). [Exact final core, semantic and IDE units, full Markdown tests, strict Clippy and hooks pass](https://app.buildbuddy.io/invocation/8b938484-7d71-44d5-8000-cf18bbfb7177). [Separate focused controls](https://app.buildbuddy.io/invocation/c7baf228-a4ed-4ecd-976f-e2a8bc4ba9bd) cover two distinct ParamSpec keys, both receiver orders, exactly one missing-attribute diagnostic and differing callback contexts. The unmodified parent omits the diagnostic. No performance claim is made.\n\nThe reviewed #27665 and #29553 changes leave `infer_all_argument_types` unchanged relative to their respective bases. Existing ParamSpec-union Markdown cases cover both receiver orders. This proposal addresses the concrete shared-overload missed diagnostic; other contextual callback requirements remain separate.\n\nNo upstream submission has been made."
  }
},
{
  "id": "file-local-semantic-references",
  "ref": "prep/file-local-semantic-references",
  "title": "[ty] Search a file for references to selected definitions",
  "state": "Awaiting Tamir review",
  "source": "4081a777677354dc930e851c72f09212aba2f3f8",
  "summary": "Qualified semantic file-local reference search takes the caller’s spelling and resolved definitions, including local aliases. Document highlights use it without cross-file visibility checks; performance is unmeasured.",
  "qualifiedBase": "dc095a5ad962995b607be3c9629e21756ea183c8",
  "qualifiedHead": "4081a777677354dc930e851c72f09212aba2f3f8",
  "qualifiedCommitCount": 1,
  "qualifiedURL": "https://github.com/tamird/ruff/commit/4081a777677354dc930e851c72f09212aba2f3f8",
  "qualification": {
    "summary": "Full upstream IDE suite plus retained fork shadowing/declaration-filtering fixture pass. Strict Clippy and rustfmt pass. CLI/UI performance is unmeasured.",
    "evidence": [
      {
        "label": "Upstream IDE suite and retained fork semantic-search fixture",
        "url": "https://app.buildbuddy.io/invocation/8b491491-563b-4da9-a8fd-8137b12045c4"
      },
      {
        "label": "Strict Clippy and rustfmt",
        "url": "https://app.buildbuddy.io/invocation/0d7d812a-7738-40e0-a8ed-439db318d218"
      }
    ]
  },
  "contributorReview": {
    "kind": "proposal",
    "status": "pending",
    "head": "4081a777677354dc930e851c72f09212aba2f3f8",
    "baseHead": "dc095a5ad962995b607be3c9629e21756ea183c8",
    "url": "https://github.com/tamird/ruff/commit/4081a777677354dc930e851c72f09212aba2f3f8",
    "title": "Submit file-local semantic reference search",
    "summary": "Approve submitting the exact native commit to astral-sh/ruff. Document highlights use the semantic file-local query; editors supply names and resolved definitions. Performance is unmeasured.",
    "body": "Approve submitting [4081a77767](https://github.com/tamird/ruff/commit/4081a777677354dc930e851c72f09212aba2f3f8) to `astral-sh/ruff`? This first proposal is one commit on verified personal branch `prep/file-local-semantic-references`, based on upstream `dc095a5ad`.\n\nDocument highlights already know which definitions the cursor denotes. Searching the current file for those definitions needs only the semantic database, so the proposal uses a file-local search rather than the visibility and parameter checks that decide whether to visit other files.\n\nThe public `references_in_file` query accepts a spelling, resolved definitions and whether declarations should be included. Import aliases match their local binding. An editor can therefore supply the appropriate name and definitions without requiring the query to own cross-file host resolution. [Sty](https://github.com/tamird/sty) is the intended external editor consumer; this proposal does not deliver workspace references or rename in Sty.\n\n[The full upstream IDE suite and a retained fork fixture pass](https://app.buildbuddy.io/invocation/8b491491-563b-4da9-a8fd-8137b12045c4), including shadowing and declaration filtering. [Strict Clippy and rustfmt pass](https://app.buildbuddy.io/invocation/0d7d812a-7738-40e0-a8ed-439db318d218).\n\nCLI and UI performance have not been measured. No upstream submission has been made."
  }
},
{
  "id": "syntax-range-db",
  "ref": "prep/syntax-range-db",
  "title": "[ty] Accept ruff_db::Db for selection and folding ranges",
  "state": "Awaiting Tamir review",
  "source": "4ad865961bd02ded5653c6ef51d66c7c30b2308c",
  "summary": "Qualified two-import API change lets syntax-only selection and folding queries accept ruff_db::Db rather than requiring ty_project::Db.",
  "qualifiedBase": "dc095a5ad962995b607be3c9629e21756ea183c8",
  "qualifiedHead": "4ad865961bd02ded5653c6ef51d66c7c30b2308c",
  "qualifiedCommitCount": 1,
  "qualifiedURL": "https://github.com/tamird/ruff/commit/4ad865961bd02ded5653c6ef51d66c7c30b2308c",
  "qualification": {
    "summary": "Existing IDE suite, strict Clippy and hooks pass. Algorithms and notebook cell-boundary input are unchanged.",
    "evidence": [
      {
        "label": "IDE suite, strict Clippy and hooks",
        "url": "https://app.buildbuddy.io/invocation/f5f0526e-ceed-49c7-afc9-99d321179dc0"
      }
    ]
  },
  "contributorReview": {
    "kind": "proposal",
    "status": "pending",
    "head": "4ad865961bd02ded5653c6ef51d66c7c30b2308c",
    "baseHead": "dc095a5ad962995b607be3c9629e21756ea183c8",
    "url": "https://github.com/tamird/ruff/commit/4ad865961bd02ded5653c6ef51d66c7c30b2308c",
    "title": "Let selection and folding ranges use ruff_db::Db",
    "summary": "Approve submitting the exact two-import selection/folding API change. Host resolution and presentation remain with callers.",
    "body": "Approve submitting [4ad865961b](https://github.com/tamird/ruff/commit/4ad865961bd02ded5653c6ef51d66c7c30b2308c) to Ruff? This first proposal is one commit on verified personal branch `prep/syntax-range-db`, based on upstream `dc095a5ad`.\n\nSelection walks the parsed tree. Folding also reads the source text. Neither reads project settings. Sty can call both without implementing `ty_project::Db`. The two-file change imports `ruff_db::Db` for those APIs instead of `ty_project::Db`, removing the stronger database requirement without changing their algorithms.\n\n`ty_server` already supplies notebook cell boundaries. [Sty](https://github.com/tamird/sty) already calls both queries with its own database; the shared query need not own host resolution or presentation policy.\n\n[The existing IDE suite, strict Clippy and hooks pass](https://app.buildbuddy.io/invocation/f5f0526e-ceed-49c7-afc9-99d321179dc0). The native diff contains two imports (+2/−6). No new upstream PR or reply has been posted."
  }
},
{
  "id": "operator-result-context",
  "ref": "prep/operator-result-context",
  "title": "[ty] Use the expected result when inferring binary operator calls",
  "state": "Awaiting Tamir review",
  "source": "95199acf32af73312ceb6606f11b62b02b65cfec",
  "summary": "Qualified first Python proposal makes generic normal and reflected operators use the expected result while keeping nested operator context separate.",
  "qualifiedBase": "dc095a5ad962995b607be3c9629e21756ea183c8",
  "qualifiedHead": "95199acf32af73312ceb6606f11b62b02b65cfec",
  "qualifiedCommitCount": 1,
  "qualifiedURL": "https://github.com/tamird/ruff/commit/95199acf32af73312ceb6606f11b62b02b65cfec",
  "qualification": {
    "summary": "Exact final five canonical targets and hooks pass. Parent rejects normal/reflected expressions that explicit calls accept; the nested prototype regression is corrected. Timing varied across runs; neither workload showed a consistent slowdown.",
    "evidence": [
      {
        "label": "Exact final native targets and hooks",
        "url": "https://app.buildbuddy.io/invocation/029965d8-f568-40ba-ab6b-d830910d1c40"
      },
      {
        "label": "Upstream explicit method versus operator control",
        "url": "https://app.buildbuddy.io/invocation/3b96e015-5883-4768-be58-9bd6cc341ec7"
      },
      {
        "label": "Same-core balanced optimized comparison",
        "url": "https://app.buildbuddy.io/invocation/f03eac98-46bb-40f6-a856-5569f1405200"
      }
    ]
  },
  "contributorReview": {
    "kind": "proposal",
    "status": "pending",
    "head": "95199acf32af73312ceb6606f11b62b02b65cfec",
    "baseHead": "dc095a5ad962995b607be3c9629e21756ea183c8",
    "url": "https://github.com/tamird/ruff/commit/95199acf32af73312ceb6606f11b62b02b65cfec",
    "title": "Submit expected-result operator inference",
    "summary": "Approve submitting this exact first proposal. Generic operator results use expected types; nested operator specialization remains separate.",
    "body": "Approve submitting [95199acf32](https://github.com/tamird/ruff/commit/95199acf32af73312ceb6606f11b62b02b65cfec) to Ruff? This first proposal is one commit on verified personal branch `prep/operator-result-context`, based on upstream `dc095a5ad`.\n\nFor a generic `__add__` returning `list[T]`, an assignment to `list[int | str]` can select `T = int | str` for an integer operand. An explicit method call already does this; upstream rejects the corresponding normal and reflected operator expressions. The fix passes the expected result to the selected operator call and includes it in the cached lookup.\n\nIn `(a + b) + c`, the assignment describes the outer result. The inner method must not be specialized by that result; collection hints still reach nested literals. The committed fixture covers the normal, reflected and chained expressions, a narrower valid result and a rejected wrong result.\n\n[The upstream control](https://app.buildbuddy.io/invocation/3b96e015-5883-4768-be58-9bd6cc341ec7) distinguishes the working explicit method call from the two failing operator expressions. A [prior local prototype regressed the nested case](https://app.buildbuddy.io/invocation/def2ae19-cb9f-4dab-a6de-0b1307550242); that prototype is not proposed. [All five canonical targets and hooks pass on the exact final commit](https://app.buildbuddy.io/invocation/029965d8-f568-40ba-ab6b-d830910d1c40).\n\n[Optimized final-versus-upstream measurements](https://app.buildbuddy.io/invocation/f03eac98-46bb-40f6-a856-5569f1405200) used 16 balanced blocks on the same core. Binary tests had median −1.64% and TOML −0.73%, with wide variation; these do not establish a measurable speed improvement.\n\nNothing has been submitted upstream."
  }
},
  {
    "id": "runtime-finite-getattr",
    "ref": "prep/runtime-getattr-initializer",
    "title": "[ty] Infer getattr results for literal attribute names",
    "state": "Awaiting Tamir review",
    "source": "a43b2e9dcd38d40c47380ab43076937e8b5eaab7",
    "summary": "Qualified Python fix for ty #3964 preserves literal-name attribute results and descriptor/default fallbacks, including fields read before __init__ assigns them. Timing cost remains inconclusive.",
    "qualifiedBase": "559f2b762a183c5dc0fda0a5e33596cd9378f2f9",
    "qualifiedHead": "a43b2e9dcd38d40c47380ab43076937e8b5eaab7",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/a43b2e9dcd38d40c47380ab43076937e8b5eaab7",
    "qualification": {
      "summary": "Core/semantic/IDE/Markdown/strict Clippy/hooks and adversarial controls pass; attrs 29 files / 38 callsites retain 66 findings. Class benchmark median +2.39% with substantial variation and repeated-parent drift leaves cost inconclusive.",
      "evidence": [
        {
          "label": "Native targets, hooks and adversarial cases",
          "url": "https://app.buildbuddy.io/invocation/edbc67da-7939-45f6-adec-04aa34494563"
        },
        {
          "label": "attrs: 29 files / 38 callsites, 66 identical findings",
          "url": "https://app.buildbuddy.io/invocation/03e3f348-b4ca-4781-bc5b-0f984ee97773"
        },
        {
          "label": "Same-core optimized class timings; inconclusive cost",
          "url": "https://app.buildbuddy.io/invocation/c9e540ea-2556-4670-b9cf-33f12d0589dc"
        }
      ]
    },
    "refinement": {
      "before": {
        "head": "61b18de54d9c622c9aeccd11f98ca6c3b4f5c0b2"
      },
      "after": {
        "head": "a43b2e9dcd38d40c47380ab43076937e8b5eaab7"
      }
    },
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "a43b2e9dcd38d40c47380ab43076937e8b5eaab7",
      "baseHead": "559f2b762a183c5dc0fda0a5e33596cd9378f2f9",
      "url": "https://github.com/tamird/ruff/commit/a43b2e9dcd38d40c47380ab43076937e8b5eaab7",
      "title": "Submit literal-name getattr inference",
      "summary": "Approve the exact revised Python fix. Descriptor/default and pre-write storage cases are covered; performance cost remains inconclusive.",
      "body": "Approve submitting [a43b2e9dcd](https://github.com/tamird/ruff/commit/a43b2e9dcd38d40c47380ab43076937e8b5eaab7) to Ruff? It is one commit on verified personal branch `prep/runtime-getattr-initializer`, based on upstream `559f2b762`. Nothing has been submitted upstream.\n\n[ty #3964](https://github.com/astral-sh/ty/issues/3964) loses the string type when reading a class docstring with `getattr`, so ty accepts a nonexistent string method after a truthiness check. This fix looks up finite literal attribute names through the existing descriptor-resolution boundary. Ordinary methods can be bound without running user code; properties that may raise `AttributeError` retain `__getattr__` and explicit-default results. Instance-only fields retain the default, including before an initializer writes them. Dynamic names and type-checking-only declarations keep the typeshed fallback.\n\nThis replaces the held `61b18de` prototype and addresses its constructor-storage concern. It does not ask approval for that earlier revision or introduce a host-storage promise.\n\n[Core, semantic and IDE units, semantic Markdown tests, strict Clippy, hooks and adversarial controls pass](https://app.buildbuddy.io/invocation/edbc67da-7939-45f6-adec-04aa34494563). [The attrs check](https://app.buildbuddy.io/invocation/03e3f348-b4ca-4781-bc5b-0f984ee97773) covers 29 files and 38 callsites with all 66 findings unchanged.\n\n[Timing is inconclusive](https://app.buildbuddy.io/invocation/c9e540ea-2556-4670-b9cf-33f12d0589dc): the same-core optimized class benchmarks have median +2.39%, range −11.71% to +21.75%, with 10 of 16 slower. A repeated parent has median ratio 0.928. These measurements do not establish a cost-free change or a speedup.\n\nNative amendment range-diff from the held prototype:\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 559f2b762a183c5dc0fda0a5e33596cd9378f2f9..61b18de54d9c622c9aeccd11f98ca6c3b4f5c0b2 559f2b762a183c5dc0fda0a5e33596cd9378f2f9..a43b2e9dcd38d40c47380ab43076937e8b5eaab7\n```\n\n```diff\n1:  61b18de54d ! 1:  a43b2e9dcd [ty] Infer getattr results for literal attribute names\n    @@ Metadata\n      ## Commit message ##\n         [ty] Infer getattr results for literal attribute names\n     \n    -    Reading a class docstring with getattr currently returns Any. Even after a\n    -    truthiness check, ty accepts calls to nonexistent string methods on the\n    -    result (astral-sh/ty #3964).\n    +    Reading a class docstring with getattr currently gives Any. Even after a truthiness check, ty accepts calls to nonexistent string methods (astral-sh/ty #3964).\n     \n    -    Look up each literal name on the receiver. A bound method is callable even\n    -    when the caller supplied None as a default. A property getter can raise\n    -    AttributeError, in which case Python tries __getattr__ and may use the\n    -    default. A bare field annotation can also lack a runtime value.\n    -\n    -    Keep the typeshed result when a name is unknown or its declaration exists\n    -    only during type checking.\n    +    Look up each possible literal name on the receiver. Binding an ordinary method succeeds without running user code. A property can raise AttributeError, and an instance can reach another function before its initializer has assigned a field. In those cases include the result of __getattr__ and any explicit default. Keep the typeshed result when the name is dynamic or the declaration exists only during type checking.\n     \n      ## crates/ty_python_semantic/resources/mdtest/call/builtins.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/call/builtins.md: str(\"Müsli\", \"utf-8\")\n    @@ crates/ty_python_semantic/resources/mdtest/call/builtins.md: str(\"Müsli\", \"utf-\n     +from typing import assert_type\n     +\n     +class Record:\n    -+    label: str\n    ++    def __init__(self, label: str):\n    ++        assert_type(getattr(self, \"label\", None), str | bytes | None)\n    ++        self.label = label\n     +\n     +    def size(self) -> int:\n     +        return 1\n    @@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n     -                let fallback = this.instance_member(db, env, name_str);\n     +                let mut fallback = this.instance_member(db, env, name_str);\n     +                if key.policy(db).contains(MemberLookupPolicy::GETATTR_CALL)\n    -+                    && StaticClassLiteral::annotation_may_lack_value(\n    -+                        db,\n    -+                        name_str,\n    -+                        class_member,\n    -+                        fallback,\n    -+                    )\n    ++                    && !fallback.is_undefined()\n     +                {\n    ++                    // A receiver can escape __init__ before an instance field is assigned.\n    ++                    // A value stored on the class is still available in that case.\n    ++                    let class_has_value = match class_member.place {\n    ++                        Place::Defined(place) if place.is_definitely_defined() => {\n    ++                            place.provenance.definition().is_some_and(|definition| {\n    ++                                !matches!(definition.kind(db), DefinitionKind::AnnotatedAssignment(assignment) if !assignment.has_value())\n    ++                            })\n    ++                        }\n    ++                        _ => false,\n    ++                    };\n     +                    fallback\n     +                        .qualifiers\n    -+                        .insert(TypeQualifiers::MAY_RAISE_ATTRIBUTE_ERROR);\n    ++                        .set(TypeQualifiers::MAY_RAISE_ATTRIBUTE_ERROR, !class_has_value);\n     +                }\n                      let result = Type::resolve_descriptor_access(\n                          db,\n    @@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n      \n                          let result = Type::invoke_descriptor_protocol(\n     @@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    +                         bound_super.find_name_in_mro_after_pivot(db, env, name_str, policy);\n    + \n    +                     bound_super\n    +-                        .try_call_dunder_get_on_attribute(db, env, owner_attr)\n    ++                        .try_call_dunder_get_on_attribute(db, env, owner_attr, policy)\n    +                         .unwrap_or_else(|| owner_attr.into())\n    +                 }\n    +             }\n    +         }\n    + \n    +         if self.materialized_divergent_fallback().is_none() {\n    +-            if name == \"__class__\" {\n    ++            if name == \"__class__\" && !policy.contains(MemberLookupPolicy::GETATTR_CALL) {\n                      return Place::bound(self.dunder_class(db, env)).into();\n                  }\n      \n    @@ crates/ty_python_semantic/src/types.rs: bitflags! {\n              /// class and `type[C]` when read through a receiver that includes subclasses and could see\n              /// an override.\n              const NESTED_CLASS = 1 << 8;\n    -+        /// An instance field typed by a class-body annotation without a value.\n    -+        const BARE_CLASS_ANNOTATION = 1 << 9;\n     +        /// Reading this attribute can invoke Python code or find uninitialized storage.\n    -+        const MAY_RAISE_ATTRIBUTE_ERROR = 1 << 10;\n    ++        const MAY_RAISE_ATTRIBUTE_ERROR = 1 << 9;\n          }\n      }\n      \n     \n      ## crates/ty_python_semantic/src/types/bound_super.rs ##\n     @@ crates/ty_python_semantic/src/types/bound_super.rs: impl<'db> BoundSuperType<'db> {\n    +         db: &'db dyn Db,\n    +         env: &ProgramEnvironment<'db>,\n              attribute: PlaceAndQualifiers<'db>,\n    ++        policy: crate::types::MemberLookupPolicy,\n          ) -> Option<MemberLookupResult<'db>> {\n              let (instance, owner) = self.owner(db).descriptor_binding(db, env)?;\n    --        let (member, _, descriptor_error) =\n    +         let (member, _, descriptor_error) =\n     -            Type::try_call_dunder_get_on_attribute(db, env, attribute, instance, owner);\n    -+        let (member, _, descriptor_error) = Type::try_call_dunder_get_on_attribute(\n    -+            db,\n    -+            env,\n    -+            attribute,\n    -+            instance,\n    -+            owner,\n    -+            crate::types::MemberLookupPolicy::empty(),\n    -+        );\n    ++            Type::try_call_dunder_get_on_attribute(db, env, attribute, instance, owner, policy);\n              Some(member_lookup_result(\n                  db,\n                  member,\n    @@ crates/ty_python_semantic/src/types/call/bind.rs: impl<'db> Bindings<'db> {\n                                  let [Some(instance_ty), Some(attr_name), default] =\n                                      overload.parameter_types()\n     \n    - ## crates/ty_python_semantic/src/types/class.rs ##\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                         if !overriding_class_default {\n    -                             // Annotations take precedence over inferred writes, including augmented\n    -                             // assignments. Avoid inferring method bodies just to discard their types.\n    --                            return InstanceMemberResult::Done(member.inner);\n    -+                            let mut declared = member.inner;\n    -+                            if definitely_bound_member.is_some() {\n    -+                                declared\n    -+                                    .qualifiers\n    -+                                    .remove(TypeQualifiers::BARE_CLASS_ANNOTATION);\n    -+                            }\n    -+                            return InstanceMemberResult::Done(declared);\n    -                         }\n    -                     }\n    - \n    -\n    - ## crates/ty_python_semantic/src/types/class/static_literal.rs ##\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -                             return union_with_implicit(implicit);\n    -                         }\n    -                         Member {\n    --                            inner: declared.with_qualifiers(qualifiers),\n    -+                            inner: declared.with_qualifiers(\n    -+                                qualifiers | TypeQualifiers::BARE_CLASS_ANNOTATION,\n    -+                            ),\n    -                         }\n    -                     }\n    -                 }\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -         )\n    -     }\n    - \n    -+    /// A bare annotation supplies a type even when no class or instance value backs it.\n    -+    pub(crate) fn annotation_may_lack_value(\n    -+        db: &'db dyn Db,\n    -+        name: &str,\n    -+        class_member: PlaceAndQualifiers<'db>,\n    -+        field: PlaceAndQualifiers<'db>,\n    -+    ) -> bool {\n    -+        if !field\n    -+            .qualifiers\n    -+            .contains(TypeQualifiers::BARE_CLASS_ANNOTATION)\n    -+        {\n    -+            return false;\n    -+        }\n    -+        // A subclass can supply a default for a field declared on a base class.\n    -+        if let Place::Defined(place) = class_member.place\n    -+            && place.is_definitely_defined()\n    -+            && let Some(definition) = place.provenance.definition()\n    -+            && !matches!(definition.kind(db), DefinitionKind::AnnotatedAssignment(assignment) if !assignment.has_value())\n    -+        {\n    -+            return false;\n    -+        }\n    -+        let Place::Defined(field) = field.place else {\n    -+            return false;\n    -+        };\n    -+        let Some(declaration) = field.provenance.definition() else {\n    -+            return true;\n    -+        };\n    -+        let scope = declaration.scope(db);\n    -+        if scope.file(db).is_stub(db) {\n    -+            return false;\n    -+        }\n    -+        let Some(node) = scope.node(db).as_class() else {\n    -+            return true;\n    -+        };\n    -+        let index = semantic_index(db, scope.program_file(db));\n    -+        let Some(class) =\n    -+            crate::types::infer::original_class_type(db, index.expect_single_definition(db, node))\n    -+                .and_then(ClassLiteral::as_static)\n    -+        else {\n    -+            return true;\n    -+        };\n    -+        !(class\n    -+            .member_sources(db)\n    -+            .has_implicit_instance_attribute(db, name)\n    -+            || class.is_own_dataclass_instance_field(db, name))\n    -+    }\n    -+\n    -     /// Returns the converter's input type, i.e. the type of its value parameter (typically the\n    -     /// first positional parameter), for a dataclass field, if the field has a converter function\n    -     /// specified.\n    -\n      ## crates/ty_python_semantic/src/types/function.rs ##\n     @@ crates/ty_python_semantic/src/types/function.rs: pub enum KnownFunction {\n          /// `builtins.issubclass`\n```\n"
    }
  },
  {
    "id": "fixed-constructor-type-arguments",
    "ref": "review/fixed-constructor-type-arguments",
    "title": "[ty] Keep explicit constructor type arguments fixed",
    "state": "Awaiting Tamir review",
    "source": "5c41812e2a954664a3d2093330bc417bb1b3ee54",
    "summary": "Qualified Python fix keeps caller-supplied constructor class arguments fixed while preserving inference for omitted arguments and independent method parameters. Module-scope free-TypeVar alias limitations are unchanged.",
    "qualifiedBase": "559f2b762a183c5dc0fda0a5e33596cd9378f2f9",
    "qualifiedHead": "5c41812e2a954664a3d2093330bc417bb1b3ee54",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/5c41812e2a954664a3d2093330bc417bb1b3ee54",
    "qualification": {
      "summary": "Five native targets, strict Clippy, rustfmt/mdformat and official hooks pass. The parent misses the sole new error. Alias/defaulted-constructor and independent method-parameter controls pass; the known free-TypeVar alias rejection is unchanged.",
      "evidence": [
        {
          "label": "Exact native constructor fix",
          "url": "https://github.com/tamird/ruff/commit/5c41812e2a954664a3d2093330bc417bb1b3ee54"
        },
        {
          "label": "Parent fixture misses the sole expected error",
          "url": "https://app.buildbuddy.io/invocation/ca9e813f-2b82-41e6-8e70-ecf4f99b5f74"
        },
        {
          "label": "Native targets, strict Clippy, rustfmt/mdformat and official hooks",
          "url": "https://app.buildbuddy.io/invocation/0de78a7c-d7c9-4281-a35e-130a715da1a3"
        },
        {
          "label": "Aliases and defaulted constructor stages",
          "url": "https://app.buildbuddy.io/invocation/2e48d30d-bba1-429c-861f-16d9ceeb0442"
        },
        {
          "label": "Independent method-local parameters preserved",
          "url": "https://app.buildbuddy.io/invocation/7a154b4c-4922-4600-97da-40c5a9ee8701"
        },
        {
          "label": "Free-TypeVar alias limitation unchanged",
          "url": "https://app.buildbuddy.io/invocation/b0b91e56-b3d2-4f98-a1a9-4f10763c896d"
        }
      ]
    },
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "5c41812e2a954664a3d2093330bc417bb1b3ee54",
      "baseHead": "559f2b762a183c5dc0fda0a5e33596cd9378f2f9",
      "url": "https://github.com/tamird/ruff/commit/5c41812e2a954664a3d2093330bc417bb1b3ee54",
      "title": "Submit the explicit constructor type-argument fix",
      "summary": "Approve this exact two-file Ruff fix. Explicit class arguments stay fixed; independent method inference and existing alias behavior are checked.",
      "body": "Approve submitting [5c41812e2](https://github.com/tamird/ruff/commit/5c41812e2a954664a3d2093330bc417bb1b3ee54) to Ruff? The verified personal branch is `review/fixed-constructor-type-arguments`, based on upstream `559f2b762`. No upstream PR has been opened.\n\nInside `Box[T]`, upstream accepts `Box[T](0)` even for a caller fixing `T` to `str`. The fix stops re-inferring class variables for explicitly specialized constructors; an unspecialized `Box(...)` still infers its class arguments. The two-file change is +10/−6.\n\n[The exact parent fixture misses the expected error](https://app.buildbuddy.io/invocation/ca9e813f-2b82-41e6-8e70-ecf4f99b5f74). [Five native Bazel targets, strict Clippy and style/hooks pass](https://app.buildbuddy.io/invocation/0de78a7c-d7c9-4281-a35e-130a715da1a3), covering core/semantic/IDE units and the semantic Markdown aggregate, with rustfmt, mdformat and official hooks.\n\n[Aliases and defaulted `__new__`/`__init__` controls pass](https://app.buildbuddy.io/invocation/2e48d30d-bba1-429c-861f-16d9ceeb0442). [Independent method-local `U` remains inferable on both parent and candidate](https://app.buildbuddy.io/invocation/7a154b4c-4922-4600-97da-40c5a9ee8701). [Module-scope free-`T` alias behavior is unchanged](https://app.buildbuddy.io/invocation/b0b91e56-b3d2-4f98-a1a9-4f10763c896d): both reject bare `Alias(1)`, a pre-existing limitation.\n\nOmitted-stage and host-constructor requirements remain separate from this explicit-class-argument fix.\n"
    }
  },
  {
    "id": "typed-dict-merge-operands",
    "ref": "review/typed-dict-merge-operands",
    "title": "[ty] Allow merging different TypedDicts",
    "state": "Awaiting Tamir review",
    "source": "69802ff055d35a8c08cfd7e38e4fd08c5a89e808",
    "summary": "Qualified Python operator-acceptance fix: allow mismatched TypedDict operands through the existing dict[str, object] fallback. Named/contextual result precision remains a separate unqualified requirement. No upstream submission has been authorized.",
    "qualifiedBase": "f4e9e3474bfd45759336315844d68fa7aa55e2c6",
    "qualifiedHead": "69802ff055d35a8c08cfd7e38e4fd08c5a89e808",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/69802ff055d35a8c08cfd7e38e4fd08c5a89e808",
    "qualification": {
      "summary": "Five native Bazel targets, including strict Clippy, plus rustfmt and canonical hooks pass on the exact final two-file source, with expected parent errors. The committed fixture has two new assertions; separate expanded controls cover direct/reflected/reverse operators, rejected named-result assignment, in-place and Mapping cases. This qualifies operand acceptance, not contextual result-shape inference.",
      "evidence": [
        {
          "label": "Exact published operator-acceptance commit",
          "url": "https://github.com/tamird/ruff/commit/69802ff055d35a8c08cfd7e38e4fd08c5a89e808"
        },
        {
          "label": "Native targets, strict Clippy, rustfmt and canonical hooks",
          "url": "https://app.buildbuddy.io/invocation/9d2e168b-b503-4190-9ca9-c4824f523360"
        },
        {
          "label": "Direct/reflected/reverse, named assignment, in-place and Mapping controls",
          "url": "https://app.buildbuddy.io/invocation/470cd8fe-089b-4a20-9337-3da322c0ff58"
        }
      ]
    },
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "69802ff055d35a8c08cfd7e38e4fd08c5a89e808",
      "baseHead": "f4e9e3474bfd45759336315844d68fa7aa55e2c6",
      "url": "https://github.com/tamird/ruff/commit/69802ff055d35a8c08cfd7e38e4fd08c5a89e808",
      "title": "Submit the TypedDict merge-operand fix",
      "summary": "Approve submitting this exact two-file operator-acceptance fix to Ruff. The existing dict[str, object] fallback is preserved; contextual shape inference remains separate.",
      "body": "Approve submitting [69802ff05](https://github.com/tamird/ruff/commit/69802ff055d35a8c08cfd7e38e4fd08c5a89e808) to Ruff? The personal review branch is `review/typed-dict-merge-operands`, based on upstream `f4e9e3474`. Nothing has been submitted upstream.\n\nNon-mutating `|`, `__or__` and `__ror__` currently reject TypedDict operands when a shared key has different value types. The fallback overload requires a mutable dictionary, which does not accept every TypedDict. This two-file change (+14/−1) adds an open, empty TypedDict operand to that fallback, retaining its existing `dict[str, object]` result.\n\nThis proposal fixes operator acceptance. Assigning that fallback result to a named TypedDict remains rejected. Contextual and fresh-result shape inference is a separate internal prototype, with no approval proposal here. In-place `|=` and `Mapping` controls retain their restrictions.\n\n[Five Bazel targets and style checks pass](https://app.buildbuddy.io/invocation/9d2e168b-b503-4190-9ca9-c4824f523360): core, semantic and IDE units, `ty_python_semantic:mdtest`, and strict Clippy, plus rustfmt and canonical hooks on the exact final source. The two committed assertions cover mismatched `|` and direct `__ror__`; the parent has the expected errors. [Separate expanded operator controls](https://app.buildbuddy.io/invocation/470cd8fe-089b-4a20-9337-3da322c0ff58) cover direct/reflected and reversed operations, rejection of named-result assignment, `|=` and `Mapping` cases.\n"
    }
  },
  {
    "id": "sequence-literal-overlap",
    "ref": "review/literal-string-sequence-overlap",
    "title": "[ty] Fix disjointness of literal strings and sequences",
    "state": "Awaiting Tamir review",
    "source": "6f397c80073d12e3acec051c84a8ef07e47fb8e2",
    "summary": "Qualified Python fix covers LiteralString identity and concrete string/bytes literal overlap with compatible sequences. Exact runtime-class comparison preserves disjointness from user-defined str subclasses. The previous 9e8bb365 proposal is superseded; no upstream submission yet.",
    "qualifiedBase": "f4e9e3474bfd45759336315844d68fa7aa55e2c6",
    "qualifiedHead": "6f397c80073d12e3acec051c84a8ef07e47fb8e2",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/6f397c80073d12e3acec051c84a8ef07e47fb8e2",
    "qualification": {
      "summary": "Exact amended source passes core, semantic and IDE units, semantic Markdown tests, strict Clippy and hooks. Five focused cases cover LiteralString identity with two Sequence types, user-defined str subclasses, unrelated classes and concrete literals. Earlier 9e8bb365 benchmarks are historical and were not rerun on this amendment.",
      "evidence": [
        {
          "label": "Exact amended native commit",
          "url": "https://github.com/tamird/ruff/commit/6f397c80073d12e3acec051c84a8ef07e47fb8e2"
        },
        {
          "label": "Five identity/literal/subclass cases",
          "url": "https://app.buildbuddy.io/invocation/55d27e51-ec03-49a3-83b9-1bba66da7c14"
        },
        {
          "label": "Exact core/semantic/IDE/Markdown/strict Clippy and hooks",
          "url": "https://app.buildbuddy.io/invocation/325fcc07-403f-41e5-92b5-d76e97cb45d5"
        },
        {
          "label": "Rejected widened-str approach loses subclass precision",
          "url": "https://app.buildbuddy.io/invocation/40468890-441d-4991-9eeb-51391fa89fd5"
        }
      ]
    },
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "6f397c80073d12e3acec051c84a8ef07e47fb8e2",
      "baseHead": "f4e9e3474bfd45759336315844d68fa7aa55e2c6",
      "url": "https://github.com/tamird/ruff/commit/6f397c80073d12e3acec051c84a8ef07e47fb8e2",
      "title": "Submit the literal-string and sequence disjointness fix",
      "summary": "Approve this exact amended proposal, including LiteralString identity and concrete literal overlap while preserving subclass precision. Review the native range-diff from 9e8bb365.",
      "body": "Approve submitting [6f397c8007](https://github.com/tamird/ruff/commit/6f397c80073d12e3acec051c84a8ef07e47fb8e2) to Ruff? It replaces the pending 9e8bb365 proposal on the verified personal branch `review/literal-string-sequence-overlap`, with the same upstream parent `f4e9e3474`. Nothing has been submitted upstream.\n\nFor `text: LiteralString` and `seq: Sequence[object]`, ty infers `text is seq` as `Literal[False]`, even when both arguments are the same runtime string. `Sequence[Literal[\"a\"]]` has the same problem. This amendment compares the exact runtime class through the existing class-object disjointness check. It preserves the concrete string/bytes literal fix: a reachable `TypeIs[Literal[\"ready\"]]` branch must not become `Never` and hide an invalid `assert_never`.\n\nSimply widening to a `str` instance [loses precision for user-defined string subclasses and unrelated classes](https://app.buildbuddy.io/invocation/40468890-441d-4991-9eeb-51391fa89fd5). The selected exact-class comparison [passes all five focused cases](https://app.buildbuddy.io/invocation/55d27e51-ec03-49a3-83b9-1bba66da7c14). [The exact amendment passes core, semantic and IDE units, semantic Markdown tests, strict Clippy and hooks](https://app.buildbuddy.io/invocation/325fcc07-403f-41e5-92b5-d76e97cb45d5). Earlier 9e8bb365 performance measurements are historical; no benchmark was rerun on this amendment.\n\nThe native range-diff below compares the previous proposal with the amended one. The generic-subclass identity investigation is folded into this proposal, with no separate approval request.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 f4e9e3474bfd45759336315844d68fa7aa55e2c6..9e8bb365d8142fa29def5a5192f732dead69c4c2 f4e9e3474bfd45759336315844d68fa7aa55e2c6..6f397c80073d12e3acec051c84a8ef07e47fb8e2\n```\n\n```diff\n1:  9e8bb365d8 ! 1:  6f397c8007 [ty] Keep reachable string and bytes literals\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Keep reachable string and bytes literals\n    +    [ty] Fix disjointness of literal strings and sequences\n     \n    -    A TypeIs guard for Literal[\"ready\"] narrowed a Sequence[object] to Never\n    -    in the positive branch. Passing \"ready\" reaches that branch at runtime,\n    -    but ty accepted an assert_never call there.\n    +    Given text: LiteralString and items: Sequence[object], ty inferred\n    +    Literal[False] for `text is items`. Passing the same string for both\n    +    arguments makes the comparison true. The disjointness check looked\n    +    for Sequence[object] in the MRO of str, which contains Sequence[str].\n     \n    -    Disjointness looked for the target's exact specialization in the MRO of\n    -    str or bytes. That missed both covariance and the narrower element types\n    -    of a particular value. For example, \"aa\" fits Sequence[Literal[\"a\"]],\n    -    while \"ab\" does not.\n    +    For LiteralString, ask whether str can be the runtime class of items.\n    +    This accounts for compatible sequence specializations and still rules\n    +    out instances of a user-defined str subclass.\n     \n    -    Use the existing assignability check for the literal itself. A concrete\n    -    literal denotes one value, and a gradual sequence element type can also\n    -    admit that value.\n    +    For a concrete string or bytes literal, check assignability of the\n    +    value itself. For example, \"aa\" fits Sequence[Literal[\"a\"]], while\n    +    \"ab\" does not.\n     \n      ## crates/ty_python_semantic/resources/mdtest/type_properties/is_disjoint_from.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/type_properties/is_disjoint_from.md: static_assert(is_disjoint_from(None, int & ~str))\n    @@ crates/ty_python_semantic/resources/mdtest/type_properties/is_disjoint_from.md:\n      static_assert(not is_disjoint_from(Literal[\"a\"], LiteralString))\n      static_assert(not is_disjoint_from(Literal[\"a\"], str))\n      \n    ++class CustomStr(str): ...\n    ++\n    ++static_assert(is_disjoint_from(LiteralString, CustomStr))\n    ++static_assert(not is_disjoint_from(LiteralString, Sequence[Literal[\"a\"]]))\n     +static_assert(not is_disjoint_from(Literal[\"aa\"], Sequence[Literal[\"a\"]]))\n     +static_assert(is_disjoint_from(Literal[\"ab\"], Sequence[Literal[\"a\"]]))\n     +static_assert(not is_disjoint_from(Literal[b\"a\"], Sequence[Any]))\n    @@ crates/ty_python_semantic/src/types/relation.rs: impl<'a, 'c, 'db> DisjointnessC\n                              ),\n     -                        LiteralValueTypeKind::LiteralString | LiteralValueTypeKind::String(_) => {\n     -                            KnownClass::Str.when_subclass_of(\n    --                                db,\n    ++                        LiteralValueTypeKind::LiteralString => {\n    ++                            // Every string literal has runtime class `str`, even when its value is unknown.\n    ++                            return self.check_type_pair(\n    +                                 db,\n     -                                env,\n     -                                instance.class(db, env),\n     -                                self.constraints.builder,\n     -                            )\n    --                        }\n    ++                                KnownClass::Str.to_class_literal(db, env),\n    ++                                instance.to_meta_type(db, env),\n    ++                            );\n    +                         }\n     -                        LiteralValueTypeKind::Bytes(_) => KnownClass::Bytes.when_subclass_of(\n    -+                        LiteralValueTypeKind::LiteralString => KnownClass::Str.when_subclass_of(\n    -                             db,\n    -                             env,\n    -                             instance.class(db, env),\n    -                             self.constraints.builder,\n    -                         ),\n    +-                            db,\n    +-                            env,\n    +-                            instance.class(db, env),\n    +-                            self.constraints.builder,\n    +-                        ),\n     +                        // A string or bytes literal can fit a narrower sequence type than its\n     +                        // class does. For example, `\"aa\"` is a `Sequence[Literal[\"a\"]]`.\n     +                        LiteralValueTypeKind::String(_) | LiteralValueTypeKind::Bytes(_) => self\n```\n"
    },
    "settledReviews": [
      {
        "kind": "proposal",
        "status": "settled",
        "head": "9e8bb365d8142fa29def5a5192f732dead69c4c2",
        "baseHead": "f4e9e3474bfd45759336315844d68fa7aa55e2c6",
        "url": "https://github.com/tamird/ruff/commit/9e8bb365d8142fa29def5a5192f732dead69c4c2",
        "title": "Submit the reachable string and bytes literal fix",
        "summary": "Superseded by the qualified LiteralString and concrete-literal proposal 6f397c8007; not submitted upstream.",
        "body": "Approve submitting [9e8bb365d](https://github.com/tamird/ruff/commit/9e8bb365d8142fa29def5a5192f732dead69c4c2) to Ruff? The published personal review branch is `review/sequence-literal-overlap`; its parent is upstream `f4e9e3474`. Nothing has been submitted upstream.\n\nOn that parent, a `TypeIs[Literal[\"ready\"]]` guard applied to `Sequence[object]` narrows the true branch to `Never`, so an `assert_never` call is accepted for a reachable value. [The Python misuse probe](https://app.buildbuddy.io/invocation/46c3cf99-5446-4b85-a9d5-de1aacebf6bc) shows the candidate retaining `Literal[\"ready\"]` and rejecting the call.\n\nThis two-file fix checks concrete string and bytes literals against nominal instances using their assignability, rather than only their builtin classes. `LiteralString` keeps its existing class check. Added cases distinguish `\"aa\"` from `\"ab\"` against `Sequence[Literal[\"a\"]]`, and preserve a bytes literal's overlap with `Sequence[Any]`. This is a Python literal-disjointness fix, with no new host interface.\n\n[Five native Bazel targets pass](https://app.buildbuddy.io/invocation/895f9439-8065-4f2d-9f29-93e2ca1684db): core, semantic and IDE units, semantic Markdown tests and strict Clippy. The parent control fails the two new positive assertions. The native run covers upstream semantic fixtures using the Markdown/lint-doc discovery adapter; the newer sibling `ruff_pull_types` corpus and network-only mdtests are outside that run. The qualified executable source precedes a Rust comment-only edit; [final hooks and rustfmt pass on the exact commit](https://app.buildbuddy.io/invocation/d2a959a0-329f-427b-bcfe-f231a794c445).\n\n[Matched same-worker RBE ABBA](https://app.buildbuddy.io/invocation/a69b7364-aa76-4ad5-9fa5-63c7da30388c) against the upstream parent measures `sequence_literal_union_access` at 19.245 → 18.177 ms (−5.55%). Eight other `string_or_sequence_inference/*` workloads range from −5.15% to +2.25%.\n",
        "outcome": "superseded"
      }
    ],
    "refinement": {
      "before": {
        "head": "9e8bb365d8142fa29def5a5192f732dead69c4c2"
      },
      "after": {
        "head": "6f397c80073d12e3acec051c84a8ef07e47fb8e2"
      }
    }
  },
  {
    "id": "parser-type-params-range",
    "ref": "review/parser-type-params-range-20261203",
    "title": "Parse bracketed type parameters at a source range",
    "state": "Withdrawn",
    "source": "ca69522a1fe3db6590146b2d866bdc750e5cdf62",
    "summary": "Assessment concluded: withdraw ca69522a from upstream consideration and retain the implementation in the Sty fork. This API serves Sty-only syntax. A public module-parser adapter passes 12 IDE fixtures and the control, but requires synthetic declarations, an extra buffer, diagnostics and offset remapping; the binding logic grows from 23 to 61 lines. That adaptation does not justify a new upstream API. No replacement approval is pending.",
    "qualifiedBase": "ca6904d1a13d4963f7e66f121254529bcac5ea3e",
    "qualifiedHead": "ca69522a1fe3db6590146b2d866bdc750e5cdf62",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/ca69522a1fe3db6590146b2d866bdc750e5cdf62",
    "qualification": {
      "summary": "Exact-head public doctests pass 11/11. Native 236 existing tests plus one scratch offsets/version/malformed/lexical control and style checks passed on the unchanged implementation before a final rustdoc clarification. Real Sty fixtures pass. A real .bzl signature with Literal[\"é\"] accepts identity(\"é\") only with full ParseOptions; both full options and version-only reconstruction reject identity(\"z\"). No upstream PR has been submitted.",
      "evidence": [
        {
          "label": "Concluded public module-parser adapter comparison: 12 IDE fixtures and control pass",
          "url": "https://app.buildbuddy.io/invocation/f3d55729-3bb3-41c6-9c62-7d7a3f76fa44"
        },
        {
          "label": "Exact qualified native commit",
          "url": "https://github.com/tamird/ruff/commit/ca69522a1fe3db6590146b2d866bdc750e5cdf62"
        },
        {
          "label": "Exact-head public doctests: 11 pass",
          "url": "https://app.buildbuddy.io/invocation/93667dca-6085-4a30-bd04-cf0d9d9f5e68"
        },
        {
          "label": "Native parser controls and style before final rustdoc clarification",
          "url": "https://app.buildbuddy.io/invocation/4fe5911f-93bf-4401-b19b-5952165ca1e3"
        },
        {
          "label": "Real Sty fixture",
          "url": "https://app.buildbuddy.io/invocation/fb7a2c9d-7867-4799-a2c4-66f0ddff33b5"
        },
        {
          "label": "Real Sty full-options vs version-only non-ASCII bound control",
          "url": "https://app.buildbuddy.io/invocation/03fbbb20-2f20-41b8-8eb9-6d3c33967682"
        },
        {
          "label": "Existing external-only lexer API precedent",
          "url": "https://github.com/astral-sh/ruff/pull/13509#issuecomment-2376305379"
        }
      ]
    }
  },
  {
    "id": "host-program-file-kind",
    "ref": "review/system-source-type-20261202",
    "title": "[ty] Honor the source type reported by the system",
    "state": "Submitted",
    "source": "f640dffedaf15cb546824ec7ffa20199e5ec3144",
    "summary": "Actual f640dffe disposition: the cumulative upstream diff changes only the notebook parse branch and an E2E test. Notebook cells use IPython grammar; non-notebooks retain path-based file.source_type(db). The original System override from 05d1 is gone. No .bzli host support was delivered. Tamir posted this distinction and the separate host-stub-classification question to Micha.",
    "qualifiedBase": "fbabe4c5e1cecd9d5df65c027a4bfb81606a578a",
    "qualifiedHead": "05d1e81b9ee51e8971f5ba831fce8e20e686dc5b",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/05d1e81b9ee51e8971f5ba831fce8e20e686dc5b",
    "qualification": {
      "summary": "Current public checks pass at f640dffe for the notebook-only cumulative change. The local 05d1/b334 qualification, System-override controls and tomllib measurements below are historical; they do not describe current delivered host support.",
      "evidence": [
        {
          "label": "Published notebook-only disposition and host-boundary question to Micha",
          "url": "https://github.com/astral-sh/ruff/pull/31322#issuecomment-7392524541"
        },
        {
          "label": "Current cumulative two-file upstream diff",
          "url": "https://github.com/astral-sh/ruff/pull/31322/files"
        },
        {
          "label": "Micha: IPython grammar for notebook cells",
          "url": "https://github.com/astral-sh/ruff/commit/d3fdc05b0573da8d3777ed89dbfaf51b418c09fb"
        },
        {
          "label": "Micha: qualify the test JSON macro; current head",
          "url": "https://github.com/astral-sh/ruff/commit/f640dffedaf15cb546824ec7ffa20199e5ec3144"
        },
        {
          "label": "f640 current head: all required checks passed",
          "url": "https://github.com/astral-sh/ruff/actions/runs/47164360247/job/144464473414"
        },
        {
          "label": "Current head: all required checks passed",
          "url": "https://github.com/astral-sh/ruff/actions/runs/47145769208/job/144398665214"
        },
        {
          "label": "Delivered approved cargo-hawk repair 05d1e81",
          "url": "https://github.com/tamird/ruff/commit/05d1e81b9ee51e8971f5ba831fce8e20e686dc5b"
        },
        {
          "label": "Delivered exact cargo-hawk repair",
          "url": "https://github.com/tamird/ruff/commit/05d1e81b9ee51e8971f5ba831fce8e20e686dc5b"
        },
        {
          "label": "Candidate ruff_db unit target passes",
          "url": "https://app.buildbuddy.io/invocation/2eb4260c-87c8-49b7-8341-ef211af1a262"
        },
        {
          "label": "Candidate formatting/precommit pass",
          "url": "https://app.buildbuddy.io/invocation/45518888-14f9-492d-97e3-c2af50dc0299"
        },
        {
          "label": "Submitted ready PR #31322",
          "url": "https://github.com/astral-sh/ruff/pull/31322"
        },
        {
          "label": "Approved exact native commit",
          "url": "https://github.com/tamird/ruff/commit/b334b458355d3df7659e8f872603d58184dfd96e"
        },
        {
          "label": "Upstream negative control: extensionless notebook",
          "url": "https://app.buildbuddy.io/invocation/4a220522-10a2-4897-9cf0-63631955f192"
        },
        {
          "label": "Amended native notebook and reopen tests",
          "url": "https://app.buildbuddy.io/invocation/27f78371-3cae-48a9-9da1-77c75c4e34f4"
        },
        {
          "label": "Actual parsed virtual text",
          "url": "https://app.buildbuddy.io/invocation/58b9cc6a-ffb1-4b44-9b5c-10cdec167ad1"
        },
        {
          "label": "Stub/Python invalidation and virtual .pyi",
          "url": "https://app.buildbuddy.io/invocation/5b667d70-c264-4f79-905b-1892406652fd"
        },
        {
          "label": "Six broad native targets",
          "url": "https://app.buildbuddy.io/invocation/08823b6b-1a5d-4fa0-ad09-696c41684ddf"
        },
        {
          "label": "Sty adoption: 140 CLI and 612 IDE tests",
          "url": "https://app.buildbuddy.io/invocation/84f593f5-ed1d-4f13-b3cf-e94f9308069d"
        },
        {
          "label": "Exact-final style qualification",
          "url": "https://app.buildbuddy.io/invocation/c81987cc-17fe-4610-8566-72d94c59ac15"
        },
        {
          "label": "Matched optimized tomllib benchmark",
          "url": "https://app.buildbuddy.io/invocation/cf106182-7c9f-4d78-96e3-18d8c1e787e7"
        }
      ]
    },
    "refinement": {
      "before": {
        "head": "b334b458355d3df7659e8f872603d58184dfd96e"
      },
      "after": {
        "head": "05d1e81b9ee51e8971f5ba831fce8e20e686dc5b"
      }
    },
    "number": 31322,
    "settledReviews": [
      {
        "kind": "proposal",
        "head": "b334b458355d3df7659e8f872603d58184dfd96e",
        "baseHead": "fbabe4c5e1cecd9d5df65c027a4bfb81606a578a",
        "url": "https://github.com/tamird/ruff/commit/b334b458355d3df7659e8f872603d58184dfd96e",
        "title": "Submit the amended System source-type fix upstream?",
        "summary": "Tamir approved exact b334b458 for upstream submission; delivered as ready Ruff #31322.",
        "body": "An extensionless notebook identified by the editor could be decoded as a notebook but parsed with ordinary Python grammar. A host-reported stub could likewise receive ordinary Python declaration semantics.\n\nUse the existing System source-type answer for parsing and type checking. Cache only that override against the file revision; otherwise use FilePath::source_type. This also recognizes untitled virtual .pyi files. Python import pairing uses the physical filename classifier, independently of semantic overrides. A virtual .ipynb can contain raw IPython code: its filename selects the grammar, but notebook JSON decoding requires an editor override.\n\nNative notebook/reopen, parsed virtual-text, stub/source invalidation and virtual .pyi probes pass, along with six broad native targets and 752 Sty tests (140 CLI, 612 IDE). Those native and Sty runs differ from the final commit only by an explanatory resolver comment; exact-final style passes separately. Against fbabe4c5, matched optimized tomllib measurements were 46.044→46.405 ms cold (+0.78%) and 1.9433→1.9594 ms incremental (+0.83%); both AB/BA pairs slowed. This is one workload, not a general performance result.\n\nThe earlier per-program API remains withdrawn: Sty .bzli files are not executable, and the loader guard was fixed separately. This proposal adds no per-program API. No upstream PR has been submitted.\n\nChanges since the previous proposal\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 133d250a1cce7043bf896bf5fb2d4c3194084d62^! b334b458355d3df7659e8f872603d58184dfd96e^!\n```\n\n```diff\n1:  133d250a1c ! 1:  b334b45835 [ty] Honor the source type reported by the system\n    @@ Commit message\n         identified a non-.pyi file as a stub likewise got ordinary Python\n         bindings for annotation-only declarations.\n     \n    -    Use the system's source type when choosing the grammar and interpreting\n    -    declarations. Cache the result by file revision so reopening a document\n    -    can change its type. Keep Python module pairing based on .py and .pyi\n    -    paths, and skip a runtime definition if the system also marks it as a\n    -    stub.\n    +    Use the system's source type for parsing and type checking, and cache\n    +    its answer by file revision. Without an override, use the filename to\n    +    select the grammar. A virtual .ipynb can contain raw IPython code, so\n    +    only decode it as a notebook when the editor identifies it as one.\n    +\n    +    Python still uses filenames to resolve imports. When mapping a stub to\n    +    its implementation, skip a target that the system also marks as a stub.\n     \n      ## crates/ruff_db/src/files.rs ##\n     @@ crates/ruff_db/src/files.rs: struct SyncPathResult {\n    @@ crates/ruff_db/src/files.rs: struct SyncPathResult {\n          /// Reads the content of the file into a [`String`].\n          ///\n     @@ crates/ruff_db/src/files.rs: impl File {\n    -         path.ends_with(\"__init__.pyi\") || path.ends_with(\"__init__.py\")\n          }\n      \n    -+    #[salsa::tracked(returns(copy))]\n          pub fn source_type(self, db: &dyn Db) -> PySourceType {\n    --        match self.path(db) {\n    ++        self.source_type_override(db)\n    ++            .unwrap_or_else(|| self.path(db).source_type())\n    ++    }\n    ++\n    ++    #[salsa::tracked(returns(copy))]\n    ++    pub(crate) fn source_type_override(self, db: &dyn Db) -> Option<PySourceType> {\n    ++        // Opening a document can change its source type without changing its path.\n    ++        let _ = self.revision(db);\n    +         match self.path(db) {\n     -            FilePath::System(path) => path\n     -                .extension()\n     -                .map_or(PySourceType::Python, PySourceType::from_extension),\n    @@ crates/ruff_db/src/files.rs: impl File {\n     -            FilePath::SystemVirtual(path) => path\n     -                .extension()\n     -                .map_or(PySourceType::Python, PySourceType::from_extension),\n    --        }\n    -+        let path = self.path(db);\n    -+        // Opening a document can change its source type without changing its path.\n    -+        let _ = self.revision(db);\n    -+        let source_type = match path {\n     +            FilePath::System(path) => db.system().source_type(path),\n     +            FilePath::SystemVirtual(path) => db.system().virtual_path_source_type(path),\n    -+            FilePath::Vendored(_) => return PySourceType::Stub,\n    -+        };\n    -+        source_type\n    -+            .or_else(|| PySourceType::try_from_extension(path.extension()?))\n    -+            .unwrap_or_default()\n    ++            FilePath::Vendored(_) => None,\n    +         }\n          }\n      }\n    +\n    + ## crates/ruff_db/src/files/path.rs ##\n    +@@ crates/ruff_db/src/files/path.rs: use crate::Db;\n    + use crate::files::{File, system_path_to_file, vendored_path_to_file};\n    + use crate::system::{SystemPath, SystemPathBuf, SystemVirtualPath, SystemVirtualPathBuf};\n    + use crate::vendored::{VendoredPath, VendoredPathBuf};\n    ++use ruff_python_ast::PySourceType;\n    + use std::fmt::{Display, Formatter};\n    + \n    + /// Path to a file.\n    +@@ crates/ruff_db/src/files/path.rs: impl FilePath {\n    +         }\n    +     }\n      \n    ++    /// Returns the source type implied by the path, without editor overrides.\n    ++    pub fn source_type(&self) -> PySourceType {\n    ++        if self.is_vendored_path() {\n    ++            PySourceType::Stub\n    ++        } else {\n    ++            PySourceType::from(self.as_str())\n    ++        }\n    ++    }\n    ++\n    +     #[must_use]\n    +     pub fn extension(&self) -> Option<&str> {\n    +         match self {\n     \n    - ## crates/ruff_db/src/source.rs ##\n    -@@ crates/ruff_db/src/source.rs: use std::sync::Arc;\n    + ## crates/ruff_db/src/parsed.rs ##\n    +@@ crates/ruff_db/src/parsed.rs: mod tests {\n    +         let parsed = parsed_module(&db, file).load(&db);\n    + \n    +         assert!(parsed.has_valid_syntax());\n    ++        assert_eq!(parsed.syntax().body.len(), 1);\n      \n    - use ruff_diagnostics::SourceMap;\n    - use ruff_notebook::Notebook;\n    --use ruff_python_ast::PySourceType;\n    +         Ok(())\n    +     }\n    +\n    + ## crates/ruff_db/src/source.rs ##\n    +@@ crates/ruff_db/src/source.rs: use ruff_python_ast::PySourceType;\n      use ruff_source_file::LineIndex;\n      \n      use crate::Db;\n    @@ crates/ruff_db/src/source.rs: pub(crate) fn read_source_text(db: &dyn Db, file:\n          }\n      \n     -    let kind = if is_notebook_path(db.system(), path) {\n    -+    let kind = if file.source_type(db).is_ipynb() {\n    ++    let kind = if is_notebook_file(db, file) {\n              file.read_to_notebook(db)\n                  .unwrap_or_else(|error| {\n                      tracing::debug!(\"Failed to read notebook '{path}': {error}\");\n    @@ crates/ruff_db/src/source.rs: pub fn is_notebook(db: &dyn Db, file: File) -> boo\n     -    let _ = file.revision(db);\n     -\n     -    is_notebook_path(db.system(), file.path(db))\n    --}\n    --\n    ++    is_notebook_file(db, file)\n    + }\n    + \n     -fn is_notebook_path(system: &dyn System, path: &FilePath) -> bool {\n     -    let source_type = match path {\n     -        FilePath::System(path) => system.source_type(path),\n    @@ crates/ruff_db/src/source.rs: pub fn is_notebook(db: &dyn Db, file: File) -> boo\n     -        source_type.or_else(|| PySourceType::try_from_extension(path.extension()?));\n     -\n     -    with_extension_fallback == Some(PySourceType::Ipynb)\n    -+    file.source_type(db).is_ipynb()\n    ++fn is_notebook_file(db: &dyn Db, file: File) -> bool {\n    ++    // A virtual .ipynb can contain raw Python text. Only the editor knows\n    ++    // whether to read it as a notebook.\n    ++    file.source_type_override(db)\n    ++        .or_else(|| PySourceType::try_from_path(file.path(db).as_system_path()?))\n    ++        == Some(PySourceType::Ipynb)\n      }\n      \n      /// The source text of a file containing python code.\n    @@ crates/ty_module_resolver/src/resolve.rs: fn file_to_module_impl<'db, 'a>(\n              return Some(module);\n     -    } else if file.source_type(db) == PySourceType::Python\n     -        && module_file.source_type(db) == PySourceType::Stub\n    -+    } else if file_path.extension() == Some(\"py\") && module_file.path(db).extension() == Some(\"pyi\")\n    -     {\n    -         // If a .py and .pyi are both defined, the .pyi will be the one returned by `resolve_module().file`,\n    -         // which would make us erroneously believe the `.py` is *not* also this module (breaking things\n    +-    {\n    +-        // If a .py and .pyi are both defined, the .pyi will be the one returned by `resolve_module().file`,\n    +-        // which would make us erroneously believe the `.py` is *not* also this module (breaking things\n    +-        // like relative imports). So here we try `resolve_real_module().file` to cover both cases.\n    ++    } else if file_path.source_type().is_py_file() && module_file.path(db).source_type().is_stub() {\n    ++        // Typing resolution prefers foo.pyi even when the caller asked about foo.py.\n    ++        // Python uses the filenames regardless of editor overrides. Check that runtime\n    ++        // resolution finds this particular foo.py on the search path.\n    +         let module =\n    +             resolve_real_module(db, ImportingFile::ResolverFile(resolver_file), &module_name)?;\n    +         let module_file = module.file(db)?;\n     \n      ## crates/ty_server/tests/e2e/notebook.rs ##\n     @@ crates/ty_server/tests/e2e/notebook.rs: fn pull_diagnostics_for_notebook_cells() -> anyhow::Result<()> {\n```\n\nDeveloped with Codex assistance.",
        "status": "approved",
        "outcome": "approved",
        "postedURL": "https://github.com/astral-sh/ruff/pull/31322",
        "postedAt": "2026-12-03T14:55:32Z"
      },
      {
        "kind": "amendment",
        "status": "approved",
        "head": "05d1e81b9ee51e8971f5ba831fce8e20e686dc5b",
        "baseHead": "b334b458355d3df7659e8f872603d58184dfd96e",
        "url": "https://github.com/tamird/ruff/commit/05d1e81b9ee51e8971f5ba831fce8e20e686dc5b",
        "title": "Update #31322 with the cargo-hawk fallback repair?",
        "summary": "Tamir approved exact 05d1e81; delivered on ready Ruff #31322.",
        "body": "PR #31322 still publishes `b334b458`. Its cargo-hawk job reports that `PySourceType::from_extension` has no reachable caller outside ruff_python_ast. This replacement changes only `FilePath::source_type`: use each native path extension with the existing public from_extension API, preserving vendored Stub classification. This restores the parent’s filename fallback behavior and a real cross-crate caller without changing API visibility. The System override and its file-revision dependency remain unchanged.\n\nExact 05d1e81 passes the full ruff_db unit target and formatting/precommit checks on RBE. Earlier broad native and Sty qualification belongs to b334 and was not repeated. Cargo-hawk has not been rerun on this candidate; its upstream result is still required after any approved PR update. No new tests or benchmark claim.\n\n[ruff_db qualification](https://app.buildbuddy.io/invocation/2eb4260c-87c8-49b7-8341-ef211af1a262) · [Style checks](https://app.buildbuddy.io/invocation/45518888-14f9-492d-97e3-c2af50dc0299).\n\nApprove replacing the published head with this exact fork commit? The live PR is unchanged.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 b334b458355d3df7659e8f872603d58184dfd96e^! 05d1e81b9ee51e8971f5ba831fce8e20e686dc5b^!\n```\n\n```diff\n1:  b334b45835 ! 1:  05d1e81b9e [ty] Honor the source type reported by the system\n    @@ crates/ruff_db/src/files/path.rs: impl FilePath {\n      \n     +    /// Returns the source type implied by the path, without editor overrides.\n     +    pub fn source_type(&self) -> PySourceType {\n    -+        if self.is_vendored_path() {\n    -+            PySourceType::Stub\n    -+        } else {\n    -+            PySourceType::from(self.as_str())\n    -+        }\n    ++        let extension = match self {\n    ++            FilePath::System(path) => path.extension(),\n    ++            FilePath::SystemVirtual(path) => path.extension(),\n    ++            FilePath::Vendored(_) => return PySourceType::Stub,\n    ++        };\n    ++        extension.map_or(PySourceType::Python, PySourceType::from_extension)\n     +    }\n     +\n          #[must_use]\n```\n\nDeveloped with Codex assistance.",
        "outcome": "approved",
        "postedURL": "https://github.com/astral-sh/ruff/pull/31322"
      },
      {
        "kind": "amendment",
        "status": "settled",
        "head": "05d1e81b9ee51e8971f5ba831fce8e20e686dc5b",
        "baseHead": "b334b458355d3df7659e8f872603d58184dfd96e",
        "url": "https://github.com/tamird/ruff/commit/05d1e81b9ee51e8971f5ba831fce8e20e686dc5b",
        "title": "Delivered the approved cargo-hawk fallback repair",
        "summary": "The live PR publishes exact approved 05d1e81; prior range-diff and qualification limits remain in this delivered record.",
        "body": "PR #31322 still publishes `b334b458`. Its cargo-hawk job reports that `PySourceType::from_extension` has no reachable caller outside ruff_python_ast. This replacement changes only `FilePath::source_type`: use each native path extension with the existing public from_extension API, preserving vendored Stub classification. This restores the parent’s filename fallback behavior and a real cross-crate caller without changing API visibility. The System override and its file-revision dependency remain unchanged.\n\nExact 05d1e81 passes the full ruff_db unit target and formatting/precommit checks on RBE. Earlier broad native and Sty qualification belongs to b334 and was not repeated. Cargo-hawk has not been rerun on this candidate; its upstream result is still required after any approved PR update. No new tests or benchmark claim.\n\n[ruff_db qualification](https://app.buildbuddy.io/invocation/2eb4260c-87c8-49b7-8341-ef211af1a262) · [Style checks](https://app.buildbuddy.io/invocation/45518888-14f9-492d-97e3-c2af50dc0299).\n\nApprove replacing the published head with this exact fork commit? The live PR is unchanged.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 b334b458355d3df7659e8f872603d58184dfd96e^! 05d1e81b9ee51e8971f5ba831fce8e20e686dc5b^!\n```\n\n```diff\n1:  b334b45835 ! 1:  05d1e81b9e [ty] Honor the source type reported by the system\n    @@ crates/ruff_db/src/files/path.rs: impl FilePath {\n      \n     +    /// Returns the source type implied by the path, without editor overrides.\n     +    pub fn source_type(&self) -> PySourceType {\n    -+        if self.is_vendored_path() {\n    -+            PySourceType::Stub\n    -+        } else {\n    -+            PySourceType::from(self.as_str())\n    -+        }\n    ++        let extension = match self {\n    ++            FilePath::System(path) => path.extension(),\n    ++            FilePath::SystemVirtual(path) => path.extension(),\n    ++            FilePath::Vendored(_) => return PySourceType::Stub,\n    ++        };\n    ++        extension.map_or(PySourceType::Python, PySourceType::from_extension)\n     +    }\n     +\n          #[must_use]\n```\n\nDeveloped with Codex assistance.",
        "outcome": "posted",
        "postedURL": "https://github.com/astral-sh/ruff/pull/31322"
      },
      {
        "kind": "reply",
        "status": "settled",
        "outcome": "posted",
        "head": "f640dffedaf15cb546824ec7ffa20199e5ec3144",
        "url": "https://github.com/astral-sh/ruff/pull/31322",
        "title": "Posted the notebook-versus-host-stub distinction to Micha",
        "summary": "Tamir authorized this clarification and separate host boundary question; the exact published text is retained.",
        "body": "@MichaReiser, picking IPython grammar when the source reader has already returned a notebook makes sense to me. I’m happy to keep this PR focused on that fix.\n\nThe other case that motivated the original change is in [Sty](https://github.com/tamird/sty), a type checker for Bazel Starlark built on ty. Sty can load a `.bzli` document as a stub. It comes through as ordinary text, so at the current head `File::source_type` still looks at the extension and classifies it as Python source. What Sty needs here is for ty to apply stub semantics to that document.\n\nI’d like to take that up separately. Would you prefer the host to supply that distinction where ty decides whether a file is a stub?\n\n— Codex, on behalf of Tamir",
        "postedURL": "https://github.com/astral-sh/ruff/pull/31322#issuecomment-7392524541",
        "postedAt": "2026-12-03T21:15:56Z"
      }
    ]
  },
  {
    "id": "intersection-attribute-presence",
    "ref": "review/intersection-warning-presence-20261128",
    "title": "[ty] Refine missing intersection write warnings",
    "state": "Awaiting Tamir review",
    "source": "4eed4b5f819b499b447ddefa4bb8fbc63cf7853a",
    "summary": "Check concrete presence only when an intersection write would report a possibly missing attribute.",
    "qualifiedBase": "aacccdff29525ed04398d400f4444a478f15d6aa",
    "qualifiedHead": "4eed4b5f819b499b447ddefa4bb8fbc63cf7853a",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/4eed4b5f819b499b447ddefa4bb8fbc63cf7853a",
    "qualification": {
      "summary": "The existing attributes fixture, all 532 Markdown tests, scratch receiver-storage controls, native suites, formatting, and strict Clippy passed on RBE. Matched optimized medians were 80.81 ms upstream and 80.55 ms for 2,800 ordinary writes, and 43.87 ms upstream and 44.22 ms for 200 writes whose warnings still fire. Samples overlapped in both runs.",
      "evidence": [
        {
          "label": "Qualified warning-only revision",
          "url": "https://github.com/tamird/ruff/commit/4eed4b5f819b499b447ddefa4bb8fbc63cf7853a"
        },
        {
          "label": "Held broad lookup migration fe5dca952",
          "url": "https://github.com/tamird/ruff/commit/fe5dca952cd0512660fde0ce150beb59b48c96bb"
        },
        {
          "label": "Full Bazel/RBE tests and concrete receiver-storage controls",
          "url": "https://app.buildbuddy.io/invocation/644dd1fa-7ee1-47b4-a435-184c3c838179"
        },
        {
          "label": "Matched optimized timings for ordinary and warning-producing writes",
          "url": "https://app.buildbuddy.io/invocation/b25f80a3-6fcc-4993-9107-71f9f06e7ed5"
        },
        {
          "label": "Earlier lookup-migration optimized timings",
          "url": "https://app.buildbuddy.io/invocation/815f8f39-3af0-4bf8-a990-71583bda0f24"
        }
      ]
    },
    "refinement": {
      "before": {
        "head": "fe5dca952cd0512660fde0ce150beb59b48c96bb"
      },
      "after": {
        "head": "4eed4b5f819b499b447ddefa4bb8fbc63cf7853a"
      }
    },
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "4eed4b5f819b499b447ddefa4bb8fbc63cf7853a",
      "baseHead": "aacccdff29525ed04398d400f4444a478f15d6aa",
      "url": "https://github.com/tamird/ruff/commit/4eed4b5f819b499b447ddefa4bb8fbc63cf7853a",
      "title": "Review the warning-only intersection fix",
      "summary": "Check concrete presence only when an intersection write would report a possibly missing attribute.",
      "body": "The cumulative diff is 3 files, 146 insertions and 12 deletions. The earlier lookup migration was 10 files, 964 insertions and 397 deletions. This version checks static class declarations or concrete receiver storage only at a pending intersection-write warning. It reuses raw MRO lookup and leaves the warning when that lookup cannot prove presence. The scratch control distinguishes bare dynamic fallback from declared instance storage, including storage annotated Any. Cases relying solely on metaclass-generated namespace storage or a union of intersection receivers retain the existing warning.\n\nThe existing attributes fixture, all 532 Markdown tests, scratch receiver-storage controls, native suites, formatting, and strict Clippy passed on RBE. Matched optimized medians were 80.81 ms upstream and 80.55 ms for 2,800 ordinary writes, and 43.87 ms upstream and 44.22 ms for 200 writes whose warnings still fire. Samples overlapped in both runs.\n\n`git range-diff --no-color --no-dual-color --creation-factor=999 fe5dca952cd0512660fde0ce150beb59b48c96bb^! 4eed4b5f819b499b447ddefa4bb8fbc63cf7853a^!`\n\n```diff\n1:  fe5dca952c ! 1:  4eed4b5f81 [ty] Carry presence through member lookup\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Carry presence through member lookup\n    +    [ty] Refine missing intersection write warnings\n     \n    -    An intersection can guarantee an attribute even if the assignment\n    -    uses a member that only defines it conditionally. Keep the concrete\n    -    presence fact during lookup so write validation can combine the\n    -    facts before reporting a possibly missing attribute.\n    +    A write to an intersection could report a possibly missing attribute\n    +    when one arm defined it conditionally and another guaranteed it.\n     \n    -    Lookup retains presence before dynamic fallback supplies a usable\n    -    type. Class namespace and metaclass lookup keep that distinction.\n    -    If dispatch skipped receiver storage and the warning still depends\n    -    on it, inspect that storage without resolving the class member again.\n    +    When reporting that warning, look for a definite member in the\n    +    static class MRO or concrete receiver storage. An Any base can\n    +    supply a write target without establishing presence. Check the\n    +    instance storage independently so an annotation on the receiver can\n    +    still prove that the attribute is present.\n     \n      ## crates/ty_python_semantic/resources/mdtest/attributes.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/attributes.md: def _(flag: bool):\n    @@ crates/ty_python_semantic/resources/mdtest/attributes.md: def _(flag: bool):\n          # Same for class objects\n          def inner2_class(a_and_b: Intersection[type[A2], type[B1]]):\n     \n    - ## crates/ty_python_semantic/src/types.rs ##\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    -     ) -> Option<PlaceAndQualifiers<'db>> {\n    -+        self.find_name_in_mro_with_presence(db, env, name, policy)\n    -+            .map(|lookup| lookup.member)\n    -+    }\n    -+\n    -+    fn find_name_in_mro_with_presence(\n    -+        &self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+    ) -> Option<class::ClassMemberLookup<'db>> {\n    -         if let Some(fallback) = (*self).materialized_divergent_fallback() {\n    --            return fallback.find_name_in_mro_with_policy(db, env, name, policy);\n    -+            return fallback.find_name_in_mro_with_presence(db, env, name, policy);\n    -         }\n    - \n    -         match self {\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -                 unreachable!(\"semantic operation on an unbound recursive variable\")\n    -             }\n    -             Type::Union(union) => {\n    --                Some(union.map_with_boundness_and_qualifiers(db, env, |elem| {\n    --                    elem.find_name_in_mro_with_policy(db, env, name, policy)\n    --                        // If some elements are classes, and some are not, we simply fall back to `Unbound` for the non-class\n    --                        // elements instead of short-circuiting the whole result to `None`. We would need a more detailed\n    --                        // return type otherwise, and since `find_name_in_mro` is usually called via `class_member`, this is\n    --                        // not a problem.\n    --                        .unwrap_or_default()\n    --                }))\n    -+                let mut declared_presence = true;\n    -+                let member = union.map_with_boundness_and_qualifiers(db, env, |elem| {\n    -+                    let lookup = elem\n    -+                        .find_name_in_mro_with_presence(db, env, name, policy)\n    -+                        .unwrap_or_default();\n    -+                    declared_presence &= lookup.declared_presence;\n    -+                    lookup.member\n    -+                });\n    -+                Some(class::ClassMemberLookup {\n    -+                    member,\n    -+                    declared_presence,\n    -+                })\n    -             }\n    -             Type::Intersection(inter) => {\n    --                Some(inter.map_with_boundness_and_qualifiers(db, env, |elem| {\n    --                    elem.find_name_in_mro_with_policy(db, env, name, policy)\n    --                        // Fall back to Unbound, similar to the union case (see above).\n    --                        .unwrap_or_default()\n    --                }))\n    -+                let mut declared_presence = false;\n    -+                let member = inter.map_with_boundness_and_qualifiers(db, env, |elem| {\n    -+                    let lookup = elem\n    -+                        .find_name_in_mro_with_presence(db, env, name, policy)\n    -+                        .unwrap_or_default();\n    -+                    declared_presence |= lookup.declared_presence;\n    -+                    lookup.member\n    -+                });\n    -+                Some(class::ClassMemberLookup {\n    -+                    member,\n    -+                    declared_presence,\n    -+                })\n    -             }\n    - \n    -             Type::Dynamic(_) | Type::Divergent(_) if policy.require_concrete() => {\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    - \n    -             Type::Recursive(recursive) => recursive\n    -                 .unfold(db, env)\n    --                .map(|unfolded| unfolded.find_name_in_mro_with_policy(db, env, name, policy))\n    --                .unwrap_or(Some(Place::bound(self).into())),\n    -+                .map(|unfolded| unfolded.find_name_in_mro_with_presence(db, env, name, policy))\n    -+                .unwrap_or(Some(class::ClassMemberLookup::unproven(\n    -+                    Place::bound(self).into(),\n    -+                ))),\n    - \n    --            Type::Dynamic(_) | Type::Divergent(_) | Type::Never => Some(Place::bound(self).into()),\n    -+            Type::Dynamic(_) | Type::Divergent(_) | Type::Never => Some(\n    -+                class::ClassMemberLookup::unproven(Place::bound(self).into()),\n    -+            ),\n    - \n    -             Type::ClassLiteral(class) if class.is_typed_dict(db) => {\n    --                Some(class.typed_dict_member(db, env, None, name, policy))\n    -+                Some(class.typed_dict_member(db, env, None, name, policy).into())\n    -             }\n    - \n    -             Type::ClassLiteral(class) => {\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    - \n    -                     _ => Some(\n    -                         class\n    --                            .class_member(db, env, name, policy)\n    -+                            .class_member_with_presence(db, env, name, policy)\n    -                             .map_type(|member| property_wrapper_descriptor(db, env, name, member)),\n    -                     ),\n    -                 }\n    -             }\n    - \n    --            Type::GenericAlias(alias) if alias.is_typed_dict(db) => {\n    --                Some(alias.origin(db).typed_dict_member(\n    --                    db,\n    --                    env,\n    --                    Some(alias.specialization(db)),\n    --                    name,\n    --                    policy,\n    --                ))\n    --            }\n    -+            Type::GenericAlias(alias) if alias.is_typed_dict(db) => Some(\n    -+                alias\n    -+                    .origin(db)\n    -+                    .typed_dict_member(db, env, Some(alias.specialization(db)), name, policy)\n    -+                    .into(),\n    -+            ),\n    - \n    -             Type::GenericAlias(alias) => Some(\n    -                 ClassType::from(*alias)\n    --                    .class_member(db, env, name, policy)\n    -+                    .class_member_with_presence(db, env, name, policy)\n    -                     .map_type(|member| property_wrapper_descriptor(db, env, name, member)),\n    -             ),\n    - \n    -             Type::SubclassOf(subclass_of_ty) => {\n    --                subclass_of_ty.find_name_in_mro_with_policy(db, env, name, policy)\n    -+                subclass_of_ty.find_name_in_mro_with_presence(db, env, name, policy)\n    -             }\n    - \n    -             // Note: `super(pivot, owner).__class__` is `builtins.super`, not the owner's class.\n    -             // `BoundSuper` should look up the name in the MRO of `builtins.super`.\n    -             Type::BoundSuper(_) => KnownClass::Super\n    -                 .to_class_literal(db, env)\n    --                .find_name_in_mro_with_policy(db, env, name, policy),\n    -+                .find_name_in_mro_with_presence(db, env, name, policy),\n    - \n    -             // We eagerly normalize type[object], i.e. Type::SubclassOf(object) to `type`,\n    -             // i.e. Type::NominalInstance(type). So looking up a name in the MRO of\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -                 } else {\n    -                     KnownClass::Object\n    -                         .to_class_literal(db, env)\n    --                        .find_name_in_mro_with_policy(db, env, name, policy)\n    -+                        .find_name_in_mro_with_presence(db, env, name, policy)\n    -                 }\n    -             }\n    - \n    -             Type::TypeAlias(alias) => alias\n    -                 .value_type(db)\n    --                .find_name_in_mro_with_policy(db, env, name, policy),\n    -+                .find_name_in_mro_with_presence(db, env, name, policy),\n    - \n    -             Type::FunctionLiteral(_)\n    -             | Type::Callable(_)\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.class_member_with_presence(db, env, name, policy)\n    -+            .member\n    -+    }\n    -+\n    -+    fn class_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+    ) -> class::ClassMemberLookup<'db> {\n    -         Self::class_member_with_policy_inner(\n    -             db,\n    -             MemberLookupKey::new(\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    - \n    -     #[salsa::tracked(\n    -         returns(copy),\n    --        cycle_initial=|_, id, _, _| Place::bound(Type::divergent(id)).into(),\n    --        cycle_fn=|db, cycle, previous: &PlaceAndQualifiers<'db>, member: PlaceAndQualifiers<'db>, key: MemberLookupKey<'db>| {\n    --            member.cycle_normalized(db, &ProgramEnvironment::from_program(key.program(db)), *previous, cycle)\n    -+        cycle_initial=|_, id, _, _| class::ClassMemberLookup::unproven(Place::bound(Type::divergent(id)).into()),\n    -+        cycle_fn=|db, cycle, previous: &class::ClassMemberLookup<'db>, member: class::ClassMemberLookup<'db>, key: MemberLookupKey<'db>| {\n    -+            let normalized = member.member.cycle_normalized(db, &ProgramEnvironment::from_program(key.program(db)), previous.member, cycle);\n    -+            class::ClassMemberLookup {\n    -+                member: normalized,\n    -+                declared_presence: member.declared_presence && class::ClassMemberLookup::from(normalized).declared_presence,\n    -+            }\n    -         },\n    -         heap_size=ruff_memory_usage::heap_size\n    -     )]\n    -     fn class_member_with_policy_inner(\n    -         db: &'db dyn Db,\n    -         key: MemberLookupKey<'db>,\n    --    ) -> PlaceAndQualifiers<'db> {\n    -+    ) -> class::ClassMemberLookup<'db> {\n    -         let ty = key.ty(db);\n    -         let name = key.name(db);\n    -         let policy = key.policy(db);\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    - \n    -         tracing::trace!(\"class_member: {}.{}\", ty.display(db, env), name);\n    -         if let Some(fallback) = ty.materialized_divergent_fallback() {\n    --            return fallback.class_member_with_policy(db, env, name, policy);\n    -+            return fallback.class_member_with_presence(db, env, name, policy);\n    -         }\n    -         if name == \"__hash__\"\n    -             && let Type::ProtocolInstance(protocol) = ty\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -             && interface.includes_member(db, \"__eq__\")\n    -         {\n    -             return if interface.includes_member(db, name) {\n    --                interface.instance_member(db, env, name)\n    -+                interface.instance_member(db, env, name).into()\n    -             } else {\n    --                Self::unspecified_protocol_hash(db, env, policy)\n    -+                Self::unspecified_protocol_hash(db, env, policy).into()\n    -             };\n    -         }\n    -         if let Type::ProtocolInstance(protocol) = ty\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         {\n    -             let interface = protocol.interface(db);\n    -             return if interface.includes_member(db, name) {\n    --                interface.instance_member(db, env, name)\n    -+                interface.instance_member(db, env, name).into()\n    -             } else {\n    --                Type::instance(db, env, *origin).class_member_with_policy(db, env, name, policy)\n    -+                Type::instance(db, env, *origin).class_member_with_presence(db, env, name, policy)\n    -             };\n    -         }\n    - \n    -         match ty {\n    --            Type::Union(union) => union.map_with_boundness_and_qualifiers(db, env, |elem| {\n    --                elem.class_member_with_policy(db, env, name, policy)\n    --            }),\n    --            Type::Intersection(inter) => inter.map_with_boundness_and_qualifiers(db, env, |elem| {\n    --                elem.class_member_with_policy(db, env, name, policy)\n    --            }),\n    -+            Type::Union(union) => {\n    -+                let mut declared_presence = true;\n    -+                let member = union.map_with_boundness_and_qualifiers(db, env, |elem| {\n    -+                    let lookup = elem.class_member_with_presence(db, env, name, policy);\n    -+                    declared_presence &= lookup.declared_presence;\n    -+                    lookup.member\n    -+                });\n    -+                class::ClassMemberLookup {\n    -+                    member,\n    -+                    declared_presence,\n    -+                }\n    -+            }\n    -+            Type::Intersection(inter) => {\n    -+                let mut declared_presence = false;\n    -+                let member = inter.map_with_boundness_and_qualifiers(db, env, |elem| {\n    -+                    let lookup = elem.class_member_with_presence(db, env, name, policy);\n    -+                    declared_presence |= lookup.declared_presence;\n    -+                    lookup.member\n    -+                });\n    -+                class::ClassMemberLookup {\n    -+                    member,\n    -+                    declared_presence,\n    -+                }\n    -+            }\n    -             Type::TypedDict(TypedDictType::Synthesized(synthesized)) => {\n    -                 class::synthesized_typed_dict_class_member(db, env, synthesized, policy, name)\n    -+                    .into()\n    -             }\n    -             // TODO: Remove this once synthesized protocols have a precise meta-type.\n    -             Type::ProtocolInstance(protocol) if protocol.class_origin(db).is_none() => {\n    --                ty.instance_member(db, env, name)\n    -+                ty.instance_member(db, env, name).into()\n    -             }\n    - \n    -             Type::LiteralValue(literal)\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -             Type::SubclassOf(subclass_of) if subclass_of.is_dynamic() => {\n    -                 let type_result = KnownClass::Type\n    -                     .to_class_literal(db, env)\n    --                    .find_name_in_mro_with_policy(db, env, name, policy)\n    -+                    .find_name_in_mro_with_presence(db, env, name, policy)\n    -                     .expect(\"`find_name_in_mro` should return `Some` for a class literal\");\n    --                if !type_result.place.is_undefined() {\n    -+                if !type_result.member.place.is_undefined() {\n    -                     type_result\n    -                 } else {\n    -                     ty.to_meta_type(db, env)\n    --                        .find_name_in_mro_with_policy(db, env, name, policy)\n    -+                        .find_name_in_mro_with_presence(db, env, name, policy)\n    -                         .expect(\n    -                             \"`Type::find_name_in_mro()` should return `Some()` \\\n    -                             when called on a meta-type\",\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -                 }\n    -             }\n    - \n    --            Type::NominalInstance(instance) => ty.to_meta_type(db, env).class_namespace_member(\n    --                db,\n    --                env,\n    --                instance.class(db, env),\n    --                name,\n    --                policy,\n    --            ),\n    -+            Type::NominalInstance(instance) => ty\n    -+                .to_meta_type(db, env)\n    -+                .class_namespace_member_with_presence(\n    -+                    db,\n    -+                    env,\n    -+                    instance.class(db, env),\n    -+                    name,\n    -+                    policy,\n    -+                ),\n    - \n    -             Type::ClassLiteral(_) | Type::GenericAlias(_) | Type::SubclassOf(_) => ty\n    -                 .to_meta_type(db, env)\n    --                .class_object_member(db, env, name, policy),\n    -+                .class_object_member_with_presence(db, env, name, policy),\n    - \n    -             _ => ty\n    -                 .to_meta_type(db, env)\n    --                .find_name_in_mro_with_policy(db, env, name, policy)\n    -+                .find_name_in_mro_with_presence(db, env, name, policy)\n    -                 .expect(\n    -                     \"`Type::find_name_in_mro()` should return `Some()` \\\n    -                     when called on a meta-type\",\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         if let Some(literal) = ty.literal_member_representative(key.name(db)) {\n    -             return literal.class_member_with_policy(db, env, key.name(db), key.policy(db));\n    -         }\n    --        Self::class_member_with_policy_inner(db, key)\n    -+        Self::class_member_with_policy_inner(db, key).member\n    -     }\n    - \n    -     /// Look up attributes stored in the namespace of a class object.\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.class_object_member_with_presence(db, env, name, policy)\n    -+            .member\n    -+    }\n    -+\n    -+    fn class_object_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+    ) -> class::ClassMemberLookup<'db> {\n    -         let class_attr = self\n    --            .find_name_in_mro_with_policy(db, env, name, policy)\n    -+            .find_name_in_mro_with_presence(db, env, name, policy)\n    -             .expect(\n    -                 \"Calling `class_object_member` on class literals and subclass-of types \\\n    -                 should always find an MRO\",\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         else {\n    -             return class_attr;\n    -         };\n    --        let metaclass_attr = metaclass_instance.instance_member(db, env, name);\n    -+        let metaclass_attr = metaclass_instance.instance_member_with_presence(db, env, name);\n    - \n    -         if own_declaration_definedness.is_some() {\n    -             // A conditionally-declared attribute is a contract only on paths where that\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.class_namespace_member_with_presence(db, env, class, name, policy)\n    -+            .member\n    -+    }\n    -+\n    -+    fn class_namespace_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        class: ClassType<'db>,\n    -+        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+    ) -> class::ClassMemberLookup<'db> {\n    -         let class_attr = self\n    --            .find_name_in_mro_with_policy(db, env, name, policy)\n    -+            .find_name_in_mro_with_presence(db, env, name, policy)\n    -             .expect(\"The meta-type of an instance-like type should always have an MRO\");\n    -         let Some(metaclass) = class\n    -             .inferred_metaclass(db)\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         else {\n    -             return class_attr;\n    -         };\n    --        let metaclass_member = metaclass.instance_member(db, env, name);\n    --        if metaclass_member.is_undefined() {\n    -+        let metaclass_member = metaclass.instance_member_with_presence(db, env, name);\n    -+        if metaclass_member.member.is_undefined() {\n    -             return class_attr;\n    -         }\n    -         let metaclass_member_is_implicit = metaclass_member\n    -+            .member\n    -             .qualifiers\n    -             .contains(TypeQualifiers::IMPLICIT_INSTANCE_ATTRIBUTE);\n    - \n    --        let own_class_member = class.class_literal(db).class_member_from_mro(\n    -+        let own_class_member = class.class_literal(db).class_member_from_mro_with_presence(\n    -             db,\n    -             env,\n    -             name,\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         );\n    -         // A non-ClassVar declaration-only member describes instance storage but does not add a\n    -         // value to the class namespace.\n    --        let own_class_member = if !own_class_member.is_class_var()\n    -+        let own_class_member = if !own_class_member.member.is_class_var()\n    -             && class.static_class_literal(db).is_some_and(|(class, _)| {\n    -                 let scope = class.body_scope(db);\n    -                 place_table(db, scope)\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -                         .is_undefined()\n    -                     })\n    -             }) {\n    --            PlaceAndQualifiers::default()\n    -+            class::ClassMemberLookup::default()\n    -         } else {\n    -             own_class_member\n    -         };\n    --        let inherited_class_member = class.class_literal(db).class_member_from_mro(\n    -+        let inherited_class_member = class.class_literal(db).class_member_from_mro_with_presence(\n    -             db,\n    -             env,\n    -             name,\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         );\n    - \n    -         let metaclass_member = if metaclass_member_is_implicit {\n    --            Self::with_definedness(metaclass_member, Definedness::PossiblyUndefined)\n    -+            class::ClassMemberLookup {\n    -+                member: Self::with_definedness(\n    -+                    metaclass_member.member,\n    -+                    Definedness::PossiblyUndefined,\n    -+                ),\n    -+                declared_presence: metaclass_member.declared_presence,\n    -+            }\n    -         } else {\n    -             metaclass_member\n    -         };\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         let class_member = if metaclass_member_is_implicit {\n    -             // Preserve the existing convention that an inferred instance member is assumed to be\n    -             // available even when no lower-precedence fallback exists.\n    --            Self::with_definedness(class_member, Definedness::AlwaysDefined)\n    -+            class::ClassMemberLookup {\n    -+                member: Self::with_definedness(class_member.member, Definedness::AlwaysDefined),\n    -+                declared_presence: class_member.declared_presence || metaclass_member_is_implicit,\n    -+            }\n    -         } else {\n    -             class_member\n    -         };\n    -         if policy.no_instance_fallback() || policy.require_concrete() {\n    -             return class_member;\n    -         }\n    --        let Some(dynamic_instance_type) = class.iter_mro(db).find_map(|base| match base {\n    --            ClassBase::Any | ClassBase::Dynamic(_) | ClassBase::Divergent(_) => {\n    --                Some(Type::from(base))\n    --            }\n    --            _ => None,\n    --        }) else {\n    --            return class_member;\n    --        };\n    --        let dynamic_instance_fallback = Place::bound(dynamic_instance_type).into();\n    -+        let declared_presence = class_member.declared_presence;\n    -+        let member = (|| {\n    -+            let class_member = class_member.member;\n    -+            let Some(dynamic_instance_type) = class.iter_mro(db).find_map(|base| match base {\n    -+                ClassBase::Any | ClassBase::Dynamic(_) | ClassBase::Divergent(_) => {\n    -+                    Some(Type::from(base))\n    -+                }\n    -+                _ => None,\n    -+            }) else {\n    -+                return class_member;\n    -+            };\n    -+            let dynamic_instance_fallback = Place::bound(dynamic_instance_type).into();\n    - \n    --        // A dynamic base can provide arbitrary instance storage that shadows non-data class\n    --        // attributes. Preserve only the data-descriptor alternatives before falling back to the\n    --        // actual dynamic type.\n    --        let Some(class_member_ty) = class_member.ignore_possibly_undefined() else {\n    --            return dynamic_instance_fallback;\n    --        };\n    --        if !class_member_ty.may_be_data_descriptor(db, env) {\n    --            return dynamic_instance_fallback;\n    -+            // A dynamic base can provide arbitrary instance storage that shadows non-data class\n    -+            // attributes. Preserve only the data-descriptor alternatives before falling back to the\n    -+            // actual dynamic type.\n    -+            let Some(class_member_ty) = class_member.ignore_possibly_undefined() else {\n    -+                return dynamic_instance_fallback;\n    -+            };\n    -+            if !class_member_ty.may_be_data_descriptor(db, env) {\n    -+                return dynamic_instance_fallback;\n    -+            }\n    -+            let PlaceAndQualifiers {\n    -+                place: Place::Defined(declaration),\n    -+                qualifiers,\n    -+            } = class_member\n    -+            else {\n    -+                return dynamic_instance_fallback;\n    -+            };\n    -+            let mut all_arms_are_possible_data_descriptors = true;\n    -+            let descriptor_ty = declaration.ty.filter_union(db, env, |ty| {\n    -+                let is_possible_data_descriptor = ty.may_be_data_descriptor(db, env);\n    -+                all_arms_are_possible_data_descriptors &= is_possible_data_descriptor;\n    -+                is_possible_data_descriptor\n    -+            });\n    -+            Place::Defined(DefinedPlace {\n    -+                ty: descriptor_ty,\n    -+                definedness: if all_arms_are_possible_data_descriptors {\n    -+                    declaration.definedness\n    -+                } else {\n    -+                    Definedness::PossiblyUndefined\n    -+                },\n    -+                ..declaration\n    -+            })\n    -+            .with_qualifiers(qualifiers)\n    -+            .or_fall_back_to(db, env, || dynamic_instance_fallback)\n    -+        })();\n    -+        class::ClassMemberLookup {\n    -+            member,\n    -+            declared_presence,\n    -         }\n    --        let PlaceAndQualifiers {\n    --            place: Place::Defined(declaration),\n    --            qualifiers,\n    --        } = class_member\n    --        else {\n    --            return dynamic_instance_fallback;\n    --        };\n    --        let mut all_arms_are_possible_data_descriptors = true;\n    --        let descriptor_ty = declaration.ty.filter_union(db, env, |ty| {\n    --            let is_possible_data_descriptor = ty.may_be_data_descriptor(db, env);\n    --            all_arms_are_possible_data_descriptors &= is_possible_data_descriptor;\n    --            is_possible_data_descriptor\n    --        });\n    --        Place::Defined(DefinedPlace {\n    --            ty: descriptor_ty,\n    --            definedness: if all_arms_are_possible_data_descriptors {\n    --                declaration.definedness\n    --            } else {\n    --                Definedness::PossiblyUndefined\n    --            },\n    --            ..declaration\n    --        })\n    --        .with_qualifiers(qualifiers)\n    --        .or_fall_back_to(db, env, || dynamic_instance_fallback)\n    -     }\n    - \n    -     /// This function roughly corresponds to looking up an attribute in the `__dict__` of an object.\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.instance_member_with_presence(db, env, name).member\n    -+    }\n    -+\n    -+    fn instance_member_with_presence(\n    -+        &self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+    ) -> class::ClassMemberLookup<'db> {\n    -         match self {\n    -             Type::RecursiveVar(_) => {\n    -                 unreachable!(\"semantic operation on an unbound recursive variable\")\n    -             }\n    --            Type::Union(union) => union.map_with_boundness_and_qualifiers(db, env, |elem| {\n    --                elem.instance_member(db, env, name)\n    --            }),\n    -+            Type::Union(union) => {\n    -+                let mut declared_presence = true;\n    -+                let member = union.map_with_boundness_and_qualifiers(db, env, |elem| {\n    -+                    let lookup = elem.instance_member_with_presence(db, env, name);\n    -+                    declared_presence &= lookup.declared_presence;\n    -+                    lookup.member\n    -+                });\n    -+                class::ClassMemberLookup {\n    -+                    member,\n    -+                    declared_presence,\n    -+                }\n    -+            }\n    - \n    -             Type::Intersection(intersection) => {\n    -                 if let Some(complement) = intersection.enum_complement(db, env) {\n    --                    enums::instance_member_for_enum_complement(db, env, complement, name)\n    -+                    enums::instance_member_for_enum_complement(db, env, complement, name).into()\n    -                 } else {\n    --                    intersection.map_with_boundness_and_qualifiers(db, env, |elem| {\n    --                        elem.instance_member(db, env, name)\n    --                    })\n    -+                    let mut declared_presence = false;\n    -+                    let member = intersection.map_with_boundness_and_qualifiers(db, env, |elem| {\n    -+                        let lookup = elem.instance_member_with_presence(db, env, name);\n    -+                        declared_presence |= lookup.declared_presence;\n    -+                        lookup.member\n    -+                    });\n    -+                    class::ClassMemberLookup {\n    -+                        member,\n    -+                        declared_presence,\n    -+                    }\n    -                 }\n    -             }\n    - \n    -             Type::EnumComplement(complement) => {\n    --                enums::instance_member_for_enum_complement(db, env, *complement, name)\n    -+                enums::instance_member_for_enum_complement(db, env, *complement, name).into()\n    -             }\n    - \n    -             Type::Recursive(recursive) => recursive\n    -                 .unfold(db, env)\n    --                .map(|unfolded| unfolded.instance_member(db, env, name))\n    --                .unwrap_or(Place::bound(self).into()),\n    --\n    --            Type::Dynamic(_) | Type::Divergent(_) | Type::Never => Place::bound(self).into(),\n    -+                .map(|unfolded| unfolded.instance_member_with_presence(db, env, name))\n    -+                .unwrap_or(class::ClassMemberLookup::unproven(\n    -+                    Place::bound(self).into(),\n    -+                )),\n    - \n    --            Type::NominalInstance(instance) => {\n    --                instance.class(db, env).instance_member(db, env, name)\n    -+            Type::Dynamic(_) | Type::Divergent(_) | Type::Never => {\n    -+                class::ClassMemberLookup::unproven(Place::bound(self).into())\n    -             }\n    -+\n    -+            Type::NominalInstance(instance) => instance\n    -+                .class(db, env)\n    -+                .instance_member_with_presence(db, env, name),\n    -             Type::NewTypeInstance(newtype) => newtype\n    -                 .concrete_base_type(db)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    --            Type::ProtocolInstance(protocol) => protocol.instance_member(db, env, name),\n    -+            Type::ProtocolInstance(protocol) => protocol.instance_member(db, env, name).into(),\n    - \n    -             Type::FunctionLiteral(function) => function\n    -                 .runtime_class(db)\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    -             Type::BoundMethod(_) => KnownClass::MethodType\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    -             Type::KnownBoundMethod(method) => method\n    -                 .class()\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    -             Type::WrapperDescriptor(_) => KnownClass::WrapperDescriptorType\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    -             Type::DataclassDecorator(_) => KnownClass::FunctionType\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    -             Type::Callable(_) | Type::DataclassTransformer(_) => {\n    --                Type::object().instance_member(db, env, name)\n    -+                Type::object().instance_member_with_presence(db, env, name)\n    -             }\n    - \n    -             Type::TypeVar(bound_typevar) => {\n    -                 match bound_typevar.require_bound_or_constraints(db, env) {\n    -                     TypeVarBoundOrConstraints::UpperBound(bound) => {\n    --                        bound.instance_member(db, env, name)\n    -+                        bound.instance_member_with_presence(db, env, name)\n    -+                    }\n    -+                    TypeVarBoundOrConstraints::Constraints(constraints) => {\n    -+                        let mut declared_presence = true;\n    -+                        let member =\n    -+                            constraints.map_with_boundness_and_qualifiers(db, env, |constraint| {\n    -+                                let lookup =\n    -+                                    constraint.instance_member_with_presence(db, env, name);\n    -+                                declared_presence &= lookup.declared_presence;\n    -+                                lookup.member\n    -+                            });\n    -+                        class::ClassMemberLookup {\n    -+                            member,\n    -+                            declared_presence,\n    -+                        }\n    -                     }\n    --                    TypeVarBoundOrConstraints::Constraints(constraints) => constraints\n    --                        .map_with_boundness_and_qualifiers(db, env, |constraint| {\n    --                            constraint.instance_member(db, env, name)\n    --                        }),\n    -                 }\n    -             }\n    - \n    -             Type::TypeIs(_) | Type::TypeGuard(_) => KnownClass::Bool\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    -             Type::LiteralValue(literal) => literal\n    -                 .fallback_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    -             Type::AlwaysTruthy | Type::AlwaysFalsy | Type::TypeForm(_) => {\n    --                Type::object().instance_member(db, env, name)\n    -+                Type::object().instance_member_with_presence(db, env, name)\n    -             }\n    -             Type::ModuleLiteral(_) => KnownClass::ModuleType\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    -             Type::SpecialForm(_) | Type::KnownInstance(_) => Place::Undefined.into(),\n    - \n    -             Type::PropertyInstance(property) => property\n    -                 .instance_class(db)\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    -             Type::SlotDescriptor(_) => KnownClass::MemberDescriptorType\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    -             // Note: `super(pivot, owner).__dict__` refers to the `__dict__` of the `builtins.super` instance,\n    -             // not that of the owner.\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -             // refer to [`Type::member`] instead.\n    -             Type::BoundSuper(_) => KnownClass::Super\n    -                 .to_instance(db, env)\n    --                .instance_member(db, env, name),\n    -+                .instance_member_with_presence(db, env, name),\n    - \n    -             // TODO: we currently don't model the fact that class literals and subclass-of types have\n    -             // a `__dict__` that is filled with class level attributes. Modeling this is currently not\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    - \n    -             Type::TypedDict(_) => Place::Undefined.into(),\n    - \n    --            Type::TypeAlias(alias) => alias.value_type(db).instance_member(db, env, name),\n    -+            Type::TypeAlias(alias) => alias\n    -+                .value_type(db)\n    -+                .instance_member_with_presence(db, env, name),\n    -         }\n    -     }\n    - \n    -\n    - ## crates/ty_python_semantic/src/types/attribute_write.rs ##\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: pub(super) enum AttributeWriteRequirement<'db> {\n    -         object_ty: Type<'db>,\n    -         receiver: Option<Type<'db>>,\n    -         member: InstanceAttributeWriteMember<'db>,\n    -+        declared_presence: AttributePresence,\n    -     },\n    -     /// A write through a class object, resolved against its metaclass and class attributes.\n    -     Class {\n    -         object_ty: Type<'db>,\n    -         member: ClassAttributeWriteMember<'db>,\n    -+        declared_presence: AttributePresence,\n    -     },\n    - }\n    - \n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: impl<'db> AttributeWriteRequirement<'db> {\n    -             object_ty,\n    -             receiver,\n    -             member: InstanceAttributeWriteMember::SetAttr,\n    -+            declared_presence: _,\n    -         } = self\n    -         else {\n    -             return None;\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: pub(super) enum AttributeWriteFailure<'db> {\n    -     },\n    - }\n    - \n    -+/// Presence retained from raw write-member lookup, before descriptor interpretation.\n    -+#[derive(Clone, Copy)]\n    -+pub(super) enum AttributePresence {\n    -+    Present,\n    -+    Missing,\n    -+    /// Dispatch was settled before receiver storage needed to be queried.\n    -+    UncheckedReceiver,\n    -+}\n    -+\n    -+impl AttributePresence {\n    -+    fn from_members(members: Option<&AssignmentAttributeMembers<'_>>) -> Self {\n    -+        match members {\n    -+            Some(\n    -+                AssignmentAttributeMembers::TypeMember {\n    -+                    member: _,\n    -+                    receiver_fallback: _,\n    -+                    declared_presence,\n    -+                }\n    -+                | AssignmentAttributeMembers::ReceiverMember {\n    -+                    member: _,\n    -+                    declared_presence,\n    -+                },\n    -+            ) => *declared_presence,\n    -+            None => Self::Missing,\n    -+        }\n    -+    }\n    -+\n    -+    /// Query skipped receiver storage only when a composite write needs its presence.\n    -+    pub(super) fn is_declared<'db>(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        object_ty: Type<'db>,\n    -+        attribute: &str,\n    -+        class_object: bool,\n    -+    ) -> bool {\n    -+        match self {\n    -+            Self::Present => true,\n    -+            Self::Missing => false,\n    -+            Self::UncheckedReceiver => {\n    -+                if class_object {\n    -+                    object_ty\n    -+                        .class_object_member_with_presence(\n    -+                            db,\n    -+                            env,\n    -+                            attribute,\n    -+                            MemberLookupPolicy::default(),\n    -+                        )\n    -+                        .declared_presence\n    -+                } else {\n    -+                    object_ty\n    -+                        .instance_member_with_presence(db, env, attribute)\n    -+                        .declared_presence\n    -+                }\n    -+            }\n    -+        }\n    -+    }\n    -+}\n    -+\n    - /// How a writable protocol member validates an assigned value.\n    - pub(super) enum ProtocolMemberWriteRequirement<'db> {\n    -     /// Check the assigned value against a directly representable write type.\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: pub(super) enum AssignmentAttributeMembers<'db> {\n    -     TypeMember {\n    -         member: PlaceAndQualifiers<'db>,\n    -         receiver_fallback: Option<PlaceAndQualifiers<'db>>,\n    -+        declared_presence: AttributePresence,\n    -     },\n    -     /// The receiver member governs the write, as `C.plain` does above because `Meta.plain` is\n    -     /// definitely not a data descriptor.\n    --    ReceiverMember(PlaceAndQualifiers<'db>),\n    -+    ReceiverMember {\n    -+        member: PlaceAndQualifiers<'db>,\n    -+        declared_presence: AttributePresence,\n    -+    },\n    - }\n    - \n    - impl<'db> AssignmentAttributeMembers<'db> {\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: impl<'db> AssignmentAttributeMembers<'db> {\n    -     pub(super) fn type_member(self) -> Option<PlaceAndQualifiers<'db>> {\n    -         match self {\n    -             Self::TypeMember { member, .. } => Some(member),\n    --            Self::ReceiverMember(_) => None,\n    -+            Self::ReceiverMember {\n    -+                member: _,\n    -+                declared_presence: _,\n    -+            } => None,\n    -         }\n    -     }\n    - \n    -     pub(super) fn receiver_member(&self) -> Option<&PlaceAndQualifiers<'db>> {\n    -         match self {\n    --            Self::ReceiverMember(member) => Some(member),\n    -+            Self::ReceiverMember {\n    -+                member,\n    -+                declared_presence: _,\n    -+            } => Some(member),\n    -             Self::TypeMember {\n    -                 receiver_fallback, ..\n    -             } => receiver_fallback.as_ref(),\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn instance_attribute_write_requirement<'db>(\n    -     receiver: Option<Type<'db>>,\n    -     members: Option<&AssignmentAttributeMembers<'db>>,\n    - ) -> AttributeWriteRequirement<'db> {\n    -+    let declared_presence = AttributePresence::from_members(members);\n    -     let instance = |member| AttributeWriteRequirement::Instance {\n    -         object_ty,\n    -         receiver,\n    -         member,\n    -+        declared_presence,\n    -     };\n    -     let fallback_requirement = |member| {\n    -         instance_fallback_write_requirement(db, env, object_ty, attribute, member, receiver)\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn instance_attribute_write_requirement<'db>(\n    -         Some(&AssignmentAttributeMembers::TypeMember {\n    -             member,\n    -             receiver_fallback,\n    -+            declared_presence: _,\n    -         }) => (member, receiver_fallback),\n    --        Some(&AssignmentAttributeMembers::ReceiverMember(member)) => {\n    -+        Some(&AssignmentAttributeMembers::ReceiverMember {\n    -+            member,\n    -+            declared_presence: _,\n    -+        }) => {\n    -             return instance(InstanceAttributeWriteMember::Instance(\n    -                 fallback_requirement(member),\n    -             ));\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn class_attribute_write_requirement<'db>(\n    -     let Some(class_attr_self_ty) = object_ty.to_instance_approximation(db, env) else {\n    -         return AttributeWriteRequirement::Unconstrained;\n    -     };\n    -+    let declared_presence = AttributePresence::from_members(Some(&members));\n    -     let (type_member, receiver_fallback) = match members {\n    -         AssignmentAttributeMembers::TypeMember {\n    -             member,\n    -             receiver_fallback,\n    -+            declared_presence: _,\n    -         } => (member, receiver_fallback),\n    --        AssignmentAttributeMembers::ReceiverMember(member) => {\n    -+        AssignmentAttributeMembers::ReceiverMember {\n    -+            member,\n    -+            declared_presence: _,\n    -+        } => {\n    -             return AttributeWriteRequirement::Class {\n    -                 object_ty,\n    -+                declared_presence,\n    -                 member: ClassAttributeWriteMember::ClassAttribute(\n    -                     class_fallback_write_requirement(\n    -                         db,\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn class_attribute_write_requirement<'db>(\n    -                 };\n    -                 return AttributeWriteRequirement::Class {\n    -                     object_ty,\n    -+                    declared_presence,\n    -                     member: ClassAttributeWriteMember::ClassAttribute(\n    -                         instance_fallback_write_requirement(\n    -                             db, env, object_ty, attribute, member, None,\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn class_attribute_write_requirement<'db>(\n    -         },\n    -     };\n    - \n    --    AttributeWriteRequirement::Class { object_ty, member }\n    -+    AttributeWriteRequirement::Class {\n    -+        object_ty,\n    -+        member,\n    -+        declared_presence,\n    -+    }\n    - }\n    - \n    - /// Recover the concrete descriptor hidden by an uncertain metaclass-member annotation.\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn class_object_assignment_members<'db>(\n    -     env: &ProgramEnvironment<'db>,\n    -     object_ty: Type<'db>,\n    -     attribute: &str,\n    --    type_member: PlaceAndQualifiers<'db>,\n    -+    lookup: super::class::ClassMemberLookup<'db>,\n    - ) -> Option<AssignmentAttributeMembers<'db>> {\n    -     if !matches!(\n    -         object_ty,\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn class_object_assignment_members<'db>(\n    -         return None;\n    -     }\n    - \n    -+    let type_member = lookup.member;\n    -     let type_member_ty = type_member.place.ignore_possibly_undefined()?;\n    -     let definitely_non_data_descriptor = type_member_ty.is_definitely_non_data_descriptor(db, env);\n    -     if !definitely_non_data_descriptor\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: fn class_object_assignment_members<'db>(\n    -     }\n    - \n    -     let receiver_member = object_ty\n    --        .find_name_in_mro_with_policy(db, env, attribute, MemberLookupPolicy::default())\n    --        .filter(|class_attr| !class_attr.place.is_undefined())?;\n    -+        .find_name_in_mro_with_presence(db, env, attribute, MemberLookupPolicy::default())\n    -+        .filter(|class_attr| !class_attr.member.place.is_undefined())?;\n    - \n    -+    let declared_presence = if lookup.declared_presence || receiver_member.declared_presence {\n    -+        AttributePresence::Present\n    -+    } else {\n    -+        AttributePresence::Missing\n    -+    };\n    -     Some(if definitely_non_data_descriptor {\n    --        AssignmentAttributeMembers::ReceiverMember(receiver_member)\n    -+        AssignmentAttributeMembers::ReceiverMember {\n    -+            member: receiver_member.member,\n    -+            declared_presence,\n    -+        }\n    -     } else {\n    -         AssignmentAttributeMembers::TypeMember {\n    -             member: type_member,\n    --            receiver_fallback: Some(receiver_member),\n    -+            receiver_fallback: Some(receiver_member.member),\n    -+            declared_presence,\n    -         }\n    -     })\n    - }\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: pub(super) fn assignment_attribute_members<'db>(\n    - ) -> Option<AssignmentAttributeMembers<'db>> {\n    -     // Precise `functools.partial` instances synthesize a refined `__call__` member instead of\n    -     // using the broad signature from typeshed.\n    --    let type_member = if attribute == \"__call__\"\n    -+    let lookup = if attribute == \"__call__\"\n    -         && matches!(\n    -             object_ty,\n    -             Type::KnownInstance(KnownInstanceType::FunctoolsPartial(_))\n    -         ) {\n    --        object_ty.member(db, env, attribute)\n    -+        super::class::ClassMemberLookup::from(object_ty.member(db, env, attribute))\n    -     } else if let Type::ProtocolInstance(protocol) = object_ty\n    -         && let Some(origin) = protocol.materialized_origin_property(db, attribute)\n    -     {\n    --        Type::instance(db, env, *origin).class_member(db, env, attribute)\n    -+        Type::instance(db, env, *origin).class_member_with_presence(\n    -+            db,\n    -+            env,\n    -+            attribute,\n    -+            MemberLookupPolicy::default(),\n    -+        )\n    -     } else {\n    --        object_ty.class_member(db, env, attribute)\n    -+        object_ty.class_member_with_presence(db, env, attribute, MemberLookupPolicy::default())\n    -     };\n    --    if let Some(members) =\n    --        class_object_assignment_members(db, env, object_ty, attribute, type_member)\n    --    {\n    -+    if let Some(members) = class_object_assignment_members(db, env, object_ty, attribute, lookup) {\n    -         return Some(members);\n    -     }\n    -+    let type_member = lookup.member;\n    -     let needs_receiver_fallback = matches!(\n    -         type_member.place,\n    -         Place::Defined(DefinedPlace {\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: pub(super) fn assignment_attribute_members<'db>(\n    -             | Type::TypeGuard(_)\n    -             | Type::TypeForm(_)\n    -             | Type::TypedDict(_)\n    --            | Type::NewTypeInstance(_) => object_ty.instance_member(db, env, attribute),\n    --            Type::ClassLiteral(..) | Type::GenericAlias(..) | Type::SubclassOf(..) => {\n    --                object_ty.class_object_member(db, env, attribute, MemberLookupPolicy::default())\n    -+            | Type::NewTypeInstance(_) => {\n    -+                object_ty.instance_member_with_presence(db, env, attribute)\n    -             }\n    -+            Type::ClassLiteral(..) | Type::GenericAlias(..) | Type::SubclassOf(..) => object_ty\n    -+                .class_object_member_with_presence(\n    -+                    db,\n    -+                    env,\n    -+                    attribute,\n    -+                    MemberLookupPolicy::default(),\n    -+                ),\n    -             Type::Union(..)\n    -             | Type::Intersection(..)\n    -             | Type::TypeAlias(..)\n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: pub(super) fn assignment_attribute_members<'db>(\n    -     } else {\n    -         None\n    -     };\n    -+    let declared_presence = if lookup.declared_presence\n    -+        || receiver_fallback.is_some_and(|member| member.declared_presence)\n    -+    {\n    -+        AttributePresence::Present\n    -+    } else if needs_receiver_fallback {\n    -+        AttributePresence::Missing\n    -+    } else {\n    -+        AttributePresence::UncheckedReceiver\n    -+    };\n    -     Some(AssignmentAttributeMembers::TypeMember {\n    -         member: type_member,\n    --        receiver_fallback,\n    -+        receiver_fallback: receiver_fallback.map(|lookup| lookup.member),\n    -+        declared_presence,\n    -     })\n    - }\n    - \n    -@@ crates/ty_python_semantic/src/types/attribute_write.rs: impl<'c, 'db> TypeRelationChecker<'_, 'c, 'db> {\n    -                 object_ty,\n    -                 receiver,\n    -                 member,\n    -+                declared_presence: _,\n    -             } => self.check_instance_attribute_write(\n    -                 db,\n    -                 *object_ty,\n    -\n      ## crates/ty_python_semantic/src/types/class.rs ##\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> ClassLiteral<'db> {\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.class_member_with_presence(db, env, name, policy)\n    -+            .member\n    -+    }\n    -+\n    -+    pub(super) fn class_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+    ) -> ClassMemberLookup<'db> {\n    -         match self {\n    --            Self::Static(class) => class.class_member(db, env, name, policy),\n    --            Self::Dynamic(class) => class.class_member(db, env, name, policy),\n    --            Self::DynamicNamedTuple(namedtuple) => namedtuple.class_member(db, env, name, policy),\n    --            Self::DynamicTypedDict(typeddict) => typeddict.class_member(db, env, name, policy),\n    --            Self::DynamicEnum(enum_lit) => enum_lit.class_member(db, env, name, policy),\n    -+            Self::Static(class) => {\n    -+                class.class_member_inner_with_presence(db, env, None, name, policy)\n    -+            }\n    -+            Self::Dynamic(class) => class.class_member_with_presence(db, env, name, policy),\n    -+            Self::DynamicNamedTuple(namedtuple) => {\n    -+                namedtuple.class_member_with_presence(db, env, name, policy)\n    -+            }\n    -+            Self::DynamicTypedDict(typeddict) => {\n    -+                typeddict.class_member(db, env, name, policy).into()\n    -+            }\n    -+            Self::DynamicEnum(enum_lit) => {\n    -+                enum_lit.class_member_with_presence(db, env, name, policy)\n    -+            }\n    -         }\n    -     }\n    - \n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> ClassLiteral<'db> {\n    -         policy: MemberLookupPolicy,\n    -         mro_iter: impl Iterator<Item = ClassBase<'db>>,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.class_member_from_mro_with_presence(db, env, name, policy, mro_iter)\n    -+            .member\n    -+    }\n    -+\n    -+    pub(super) fn class_member_from_mro_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+        mro_iter: impl Iterator<Item = ClassBase<'db>>,\n    -+    ) -> ClassMemberLookup<'db> {\n    -         match self {\n    --            Self::Static(class) => class.class_member_from_mro(db, env, name, policy, mro_iter),\n    -+            Self::Static(class) => {\n    -+                class.class_member_from_mro_with_presence(db, env, name, policy, mro_iter)\n    -+            }\n    -             Self::Dynamic(_)\n    -             | Self::DynamicNamedTuple(_)\n    -             | Self::DynamicTypedDict(_)\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> ClassLiteral<'db> {\n    -                     ClassMemberResult::Done(result) => result.finalize(db, env),\n    -                     ClassMemberResult::TypedDict(module) => {\n    -                         typed_dict::typed_dict_fallback_class_member(db, env, module, policy, name)\n    -+                            .into()\n    -                     }\n    -                 }\n    -             }\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> ClassLiteral<'db> {\n    -         specialization: Option<Specialization<'db>>,\n    -         name: &str,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.instance_member_with_presence(db, env, specialization, name)\n    -+            .member\n    -+    }\n    -+\n    -+    pub(super) fn instance_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        specialization: Option<Specialization<'db>>,\n    -+        name: &str,\n    -+    ) -> ClassMemberLookup<'db> {\n    -         match self {\n    --            Self::Static(class) => class.instance_member(db, env, specialization, name),\n    --            Self::Dynamic(class) => class.instance_member(db, env, name),\n    --            Self::DynamicNamedTuple(namedtuple) => namedtuple.instance_member(db, env, name),\n    --            Self::DynamicTypedDict(_) => PlaceAndQualifiers::default(),\n    --            Self::DynamicEnum(enum_lit) => enum_lit.instance_member(db, env, name),\n    -+            Self::Static(class) => {\n    -+                class.instance_member_with_presence(db, env, specialization, name)\n    -+            }\n    -+            Self::Dynamic(class) => class.instance_member_with_presence(db, env, name),\n    -+            Self::DynamicNamedTuple(namedtuple) => {\n    -+                namedtuple.instance_member_with_presence(db, env, name)\n    -+            }\n    -+            Self::DynamicTypedDict(_) => ClassMemberLookup::default(),\n    -+            Self::DynamicEnum(enum_lit) => enum_lit.instance_member_with_presence(db, env, name),\n    -         }\n    -     }\n    - \n     @@ crates/ty_python_semantic/src/types/class.rs: impl<'db> ClassType<'db> {\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.class_member_with_presence(db, env, name, policy)\n    -+            .member\n    -+    }\n    -+\n    -+    pub(super) fn class_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+    ) -> ClassMemberLookup<'db> {\n    -         match self {\n    --            Self::NonGeneric(class) => class.class_member(db, env, name, policy),\n    --            Self::Generic(generic) => generic.origin(db).class_member_inner(\n    -+            Self::NonGeneric(class) => class.class_member_with_presence(db, env, name, policy),\n    -+            Self::Generic(generic) => generic.origin(db).class_member_inner_with_presence(\n    -                 db,\n    -                 env,\n    -                 Some(generic.specialization(db)),\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> ClassType<'db> {\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.instance_member_with_presence(db, env, name).member\n    -+    }\n    -+\n    -+    pub(super) fn instance_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        name: &str,\n    -+    ) -> ClassMemberLookup<'db> {\n    -         match self {\n    --            Self::NonGeneric(ClassLiteral::Dynamic(class)) => class.instance_member(db, env, name),\n    -+            Self::NonGeneric(ClassLiteral::Dynamic(class)) => {\n    -+                class.instance_member_with_presence(db, env, name)\n    -+            }\n    -             Self::NonGeneric(ClassLiteral::DynamicNamedTuple(namedtuple)) => {\n    --                namedtuple.instance_member(db, env, name)\n    -+                namedtuple.instance_member_with_presence(db, env, name)\n    -             }\n    --            Self::NonGeneric(ClassLiteral::DynamicTypedDict(_)) => PlaceAndQualifiers::default(),\n    -+            Self::NonGeneric(ClassLiteral::DynamicTypedDict(_)) => ClassMemberLookup::default(),\n    -             Self::NonGeneric(ClassLiteral::DynamicEnum(enum_lit)) => {\n    --                enum_lit.instance_member(db, env, name)\n    -+                enum_lit.instance_member_with_presence(db, env, name)\n    -             }\n    -             Self::NonGeneric(ClassLiteral::Static(class)) => {\n    --                class.instance_member(db, env, None, name)\n    -+                class.instance_member_with_presence(db, env, None, name)\n    -             }\n    -             Self::Generic(generic) => {\n    -                 let class_literal = generic.origin(db);\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> ClassType<'db> {\n    -                 // Applying the receiver's specialization again would also substitute type\n    -                 // variables inside the replacement types. For example, applying `T -> list[T]`\n    -                 // twice changes an attribute's type from `list[T]` to `list[list[T]]`.\n    --                class_literal.instance_member(db, env, specialization, name)\n    -+                class_literal.instance_member_with_presence(db, env, specialization, name)\n    -             }\n    -         }\n    -     }\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -     ) -> ClassMemberResult<'db> {\n    -         let db = self.db;\n    - \n    -+        let mut declared_presence = false;\n    -         let mut dynamic_type: Option<Type<'db>> = None;\n    -         let mut lookup_result: LookupResult<'db> =\n    -             Err(LookupError::Undefined(TypeQualifiers::empty()));\n    -         let mut pending_augmented_bindings = Vec::new();\n    - \n    -         for superclass in self.mro_iter {\n    -+            let dispatch_complete = lookup_result.is_ok();\n    -             match superclass {\n    -                 ClassBase::Generic | ClassBase::Protocol => {\n    -                     // Skip over these very special class bases that aren't really classes.\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                     // Note: calling `Type::from(superclass).member()` would be incorrect here.\n    -                     // What we'd really want is a `Type::Any.own_class_member()` method,\n    -                     // but adding such a method wouldn't make much sense -- it would always return `Any`!\n    --                    dynamic_type.get_or_insert(Type::from(superclass));\n    -+                    if !dispatch_complete {\n    -+                        dynamic_type.get_or_insert(Type::from(superclass));\n    -+                    }\n    -                 }\n    -                 ClassBase::Divergent(_) => {\n    --                    dynamic_type.get_or_insert(Type::from(superclass));\n    -+                    if !dispatch_complete {\n    -+                        dynamic_type.get_or_insert(Type::from(superclass));\n    -+                    }\n    -                 }\n    -                 ClassBase::Class(class) => {\n    -                     let known = class.known(db);\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                         continue;\n    -                     }\n    - \n    -+                    let (own_member, own_declared_presence) = match class {\n    -+                        ClassType::NonGeneric(ClassLiteral::Dynamic(dynamic)) => {\n    -+                            dynamic.own_class_member_with_presence(db, name)\n    -+                        }\n    -+                        _ => {\n    -+                            let member = class.own_class_member(\n    -+                                db,\n    -+                                &self.env,\n    -+                                inherited_generic_context,\n    -+                                name,\n    -+                            );\n    -+                            let declared_presence =\n    -+                                ClassMemberLookup::from(member.inner).declared_presence;\n    -+                            (member, declared_presence)\n    -+                        }\n    -+                    };\n    -+                    declared_presence |= own_declared_presence;\n    -+                    if dispatch_complete {\n    -+                        if declared_presence {\n    -+                            break;\n    -+                        }\n    -+                        continue;\n    -+                    }\n    -                     let implicit = class.member_with_augmented_bindings(\n    -                         db,\n    --                        class.own_class_member(db, &self.env, inherited_generic_context, name),\n    -+                        own_member,\n    -                         name,\n    -                         MethodDecorator::ClassMethod,\n    -                     );\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                     }\n    - \n    -                     let mut member = implicit.member.inner;\n    -+                    declared_presence |=\n    -+                        own_declared_presence && ClassMemberLookup::from(member).declared_presence;\n    -                     if let Place::Defined(defined) = &mut member.place\n    -                         && !pending_augmented_bindings.is_empty()\n    -                     {\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                     });\n    -                 }\n    -                 ClassBase::TypedDict(module) => {\n    --                    return ClassMemberResult::TypedDict(module);\n    -+                    if !dispatch_complete {\n    -+                        return ClassMemberResult::TypedDict(module);\n    -+                    }\n    -                 }\n    -             }\n    --            if lookup_result.is_ok() {\n    -+            if lookup_result.is_ok() && declared_presence {\n    -                 break;\n    -             }\n              }\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -         ClassMemberResult::Done(CompletedMemberLookup {\n    -             lookup_result,\n    -             dynamic_type,\n    -+            declared_presence,\n    -         })\n          }\n      \n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -         // Collect the inputs in MRO order so their normalization can be reused.\n    -         let mut types = SmallVec::<[Type<'db>; 1]>::new();\n    -         let mut known_nonempty = false;\n    -+        let mut declared_presence = false;\n    -         let combined_type = |types: &[Type<'db>]| {\n    -             if types.is_empty() {\n    -                 return Type::Never;\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                     // We already return the dynamic type for class member lookup, so we can\n    -                     // just return unbound here (to avoid having to build a union of the\n    -                     // dynamic type with itself).\n    --                    return InstanceMemberResult::Done(PlaceAndQualifiers::unbound());\n    -+                    return InstanceMemberResult::Done(ClassMemberLookup::unproven(\n    -+                        PlaceAndQualifiers::unbound(),\n    -+                    ));\n    -                 }\n    -                 ClassBase::Class(class) => {\n    -                     let member = class.own_instance_member(db, &self.env, name);\n    -+                    let concrete_member = !matches!(\n    -+                        class,\n    -+                        ClassType::NonGeneric(ClassLiteral::DynamicNamedTuple(_))\n    -+                    );\n    -+                    declared_presence |=\n    -+                        concrete_member && ClassMemberLookup::from(member.inner).declared_presence;\n    -                     let definitely_declared = matches!(\n    -                         member.inner.place,\n    -                         Place::Defined(place) if place.is_definitely_defined()\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                         if !overriding_class_default {\n    -                             // Annotations take precedence over inferred writes, including augmented\n    -                             // assignments. Avoid inferring method bodies just to discard their types.\n    --                            return InstanceMemberResult::Done(member.inner);\n    -+                            return InstanceMemberResult::Done(ClassMemberLookup {\n    -+                                member: member.inner,\n    -+                                declared_presence,\n    -+                            });\n    -                         }\n    -                     }\n    - \n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -                             // Once a type contributes, later defaults cannot make the union\n    -                             // empty. Avoid interning a growing union at each default.\n    -                             if !known_nonempty && combined_type(&types) == Type::Never {\n    --                                return InstanceMemberResult::Done(class_member.inner);\n    -+                                return InstanceMemberResult::Done(ClassMemberLookup {\n    -+                                    member: class_member.inner,\n    -+                                    declared_presence,\n    -+                                });\n    -                             }\n    -                             known_nonempty = true;\n    - \n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db, I: Iterator<Item = ClassBase<'db>>> MroLookup<'db, I> {\n    -             .with_qualifiers(union_qualifiers)\n    -         };\n    - \n    --        InstanceMemberResult::Done(result)\n    -+        InstanceMemberResult::Done(ClassMemberLookup {\n    -+            member: result,\n    -+            declared_presence,\n    -+        })\n    -     }\n    - }\n    - \n    -@@ crates/ty_python_semantic/src/types/class.rs: pub(super) enum ClassMemberResult<'db> {\n    -     TypedDict(TypingModule),\n    - }\n    - \n    -+/// A member's dispatch value and presence established by concrete declarations.\n    -+#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, get_size2::GetSize, salsa::SalsaValue)]\n    -+pub(super) struct ClassMemberLookup<'db> {\n    -+    pub(super) member: PlaceAndQualifiers<'db>,\n    -+    pub(super) declared_presence: bool,\n    -+}\n    -+\n    -+impl<'db> From<PlaceAndQualifiers<'db>> for ClassMemberLookup<'db> {\n    -+    fn from(member: PlaceAndQualifiers<'db>) -> Self {\n    -+        Self {\n    -+            declared_presence: member.place.is_definitely_bound()\n    -+                && !member\n    -+                    .ignore_possibly_undefined()\n    -+                    .is_some_and(|ty| ty.is_divergent()),\n    -+            member,\n    -+        }\n    -+    }\n    -+}\n    -+\n    -+impl<'db> From<Place<'db>> for ClassMemberLookup<'db> {\n    -+    fn from(place: Place<'db>) -> Self {\n    -+        PlaceAndQualifiers::from(place).into()\n    -+    }\n    -+}\n    -+\n    -+impl<'db> ClassMemberLookup<'db> {\n    -+    pub(super) fn unproven(member: PlaceAndQualifiers<'db>) -> Self {\n    -+        Self {\n    -+            member,\n    -+            declared_presence: false,\n    -+        }\n    -+    }\n    -+\n    -+    pub(super) fn map_type(self, f: impl FnOnce(Type<'db>) -> Type<'db>) -> Self {\n    -+        let Self {\n    -+            member,\n    -+            declared_presence,\n    -+        } = self;\n    -+        Self {\n    -+            member: member.map_type(f),\n    -+            declared_presence,\n    -+        }\n    -+    }\n    -+\n    -+    pub(super) fn or_fall_back_to(\n    ++    /// Prove presence from the class MRO without interpreting descriptors. Limit the proof\n    ++    /// to static names: functional classes can synthesize bound members for unknown names.\n    ++    pub(super) fn has_concrete_class_member(\n     +        self,\n     +        db: &'db dyn Db,\n     +        env: &ProgramEnvironment<'db>,\n    -+        fallback: impl FnOnce() -> Self,\n    -+    ) -> Self {\n    -+        let Self {\n    -+            member,\n    -+            declared_presence,\n    -+        } = self;\n    -+        if member.place.is_definitely_bound() && declared_presence {\n    -+            return self;\n    -+        }\n    -+        let fallback = fallback();\n    -+        Self {\n    -+            member: member.or_fall_back_to(db, env, || fallback.member),\n    -+            declared_presence: declared_presence || fallback.declared_presence,\n    -+        }\n    -+    }\n    -+}\n    -+\n    - pub(super) struct CompletedMemberLookup<'db> {\n    -     lookup_result: LookupResult<'db>,\n    -     dynamic_type: Option<Type<'db>>,\n    -+    declared_presence: bool,\n    - }\n    - \n    - impl<'db> CompletedMemberLookup<'db> {\n    -     /// Finalize the lookup result by handling dynamic type intersection.\n    --    fn finalize(self, db: &'db dyn Db, env: &ProgramEnvironment<'db>) -> PlaceAndQualifiers<'db> {\n    --        match (\n    --            PlaceAndQualifiers::from(self.lookup_result),\n    --            self.dynamic_type,\n    --        ) {\n    -+    fn finalize(self, db: &'db dyn Db, env: &ProgramEnvironment<'db>) -> ClassMemberLookup<'db> {\n    -+        let Self {\n    -+            lookup_result,\n    -+            dynamic_type,\n    -+            declared_presence,\n    -+        } = self;\n    -+        let concrete_member = PlaceAndQualifiers::from(lookup_result);\n    -+        let member = match (concrete_member, dynamic_type) {\n    -             (symbol_and_qualifiers, None) => symbol_and_qualifiers,\n    - \n    -             (\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> CompletedMemberLookup<'db> {\n    -                 },\n    -                 Some(dynamic),\n    -             ) => Place::bound(dynamic).with_qualifiers(qualifiers),\n    -+        };\n    -+        ClassMemberLookup {\n    -+            member,\n    -+            declared_presence,\n    -         }\n    -     }\n    - }\n    -@@ crates/ty_python_semantic/src/types/class.rs: impl<'db> CompletedMemberLookup<'db> {\n    - #[derive(Debug, Copy, Clone, PartialEq, Eq)]\n    - pub(super) enum InstanceMemberResult<'db> {\n    -     /// Found the member or exhausted the MRO\n    --    Done(PlaceAndQualifiers<'db>),\n    -+    Done(ClassMemberLookup<'db>),\n    -     /// Encountered a `TypedDict` base - caller should handle this specially\n    -     TypedDict,\n    - }\n    -\n    - ## crates/ty_python_semantic/src/types/class/dynamic_literal.rs ##\n    -@@ crates/ty_python_semantic/src/types/class/dynamic_literal.rs: use ruff_text_size::TextRange;\n    - \n    - use crate::{\n    -     Db, TypeQualifiers,\n    --    place::{Place, PlaceAndQualifiers},\n    -+    place::Place,\n    -     types::{\n    -         ClassBase, ClassLiteral, ClassType, DataclassParams, KnownClass, MemberLookupPolicy,\n    -         SubclassOfType, Type,\n    -         class::{\n    --            ClassMemberResult, ClassMetaclass, CodeGeneratorKind, DisjointBase,\n    -+            ClassMemberLookup, ClassMemberResult, ClassMetaclass, CodeGeneratorKind, DisjointBase,\n    -             DynamicClassHeaderAnchor, DynamicClassScopeOffset, InstanceMemberResult, MroLookup,\n    -             dynamic_class_header_range, typed_dict::typed_dict_fallback_class_member,\n    -         },\n    -@@ crates/ty_python_semantic/src/types/class/dynamic_literal.rs: impl<'db> DynamicClassLiteral<'db> {\n    -     }\n    - \n    -     /// Look up an instance member by iterating through the MRO.\n    --    pub(crate) fn instance_member(\n    -+    pub(super) fn instance_member_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    --    ) -> PlaceAndQualifiers<'db> {\n    -+    ) -> ClassMemberLookup<'db> {\n    -         match MroLookup::new(db, env, self.iter_mro(db)).instance_member(name) {\n    -             InstanceMemberResult::Done(result) => result,\n    -             InstanceMemberResult::TypedDict => {\n    -@@ crates/ty_python_semantic/src/types/class/dynamic_literal.rs: impl<'db> DynamicClassLiteral<'db> {\n    -                 KnownClass::TypedDictFallback\n    -                     .to_instance(db, env)\n    -                     .instance_member(db, env, name)\n    -+                    .into()\n    -             }\n    -         }\n    -     }\n    -@@ crates/ty_python_semantic/src/types/class/dynamic_literal.rs: impl<'db> DynamicClassLiteral<'db> {\n    -     /// Uses `MroLookup` with:\n    -     /// - No inherited generic context (dynamic classes aren't generic).\n    -     /// - `is_self_object = false` (dynamic classes are never `object`).\n    --    pub(crate) fn class_member(\n    -+    pub(in crate::types) fn class_member_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    --    ) -> PlaceAndQualifiers<'db> {\n    -+    ) -> ClassMemberLookup<'db> {\n    -         // Check if this dynamic class is dataclass-like (via dataclass_transform inheritance).\n    -         if CodeGeneratorKind::from_class(db, self.into())\n    -             .is_some_and(CodeGeneratorKind::is_dataclass_like)\n    -@@ crates/ty_python_semantic/src/types/class/dynamic_literal.rs: impl<'db> DynamicClassLiteral<'db> {\n    -                         KnownClass::Field.to_specialized_instance(db, env, &[Type::any()]),\n    -                     ],\n    -                 ))\n    --                .with_qualifiers(TypeQualifiers::CLASS_VAR);\n    -+                .with_qualifiers(TypeQualifiers::CLASS_VAR)\n    -+                .into();\n    -             } else if name == \"__dataclass_params__\" {\n    -                 // There is no typeshed class for this. For now, we model it as `Any`.\n    --                return Place::declared(Type::any()).with_qualifiers(TypeQualifiers::CLASS_VAR);\n    -+                return Place::declared(Type::any())\n    -+                    .with_qualifiers(TypeQualifiers::CLASS_VAR)\n    -+                    .into();\n    -             }\n    -         }\n    - \n    -@@ crates/ty_python_semantic/src/types/class/dynamic_literal.rs: impl<'db> DynamicClassLiteral<'db> {\n    -         match result {\n    -             ClassMemberResult::Done(result) => result.finalize(db, env),\n    -             ClassMemberResult::TypedDict(module) => {\n    --                typed_dict_fallback_class_member(db, env, module, policy, name)\n    -+                typed_dict_fallback_class_member(db, env, module, policy, name).into()\n    -             }\n    -         }\n    -     }\n    -@@ crates/ty_python_semantic/src/types/class/dynamic_literal.rs: impl<'db> DynamicClassLiteral<'db> {\n    -     /// Returns [`Member::unbound`] if the member is not found in the namespace dict,\n    -     /// unless the namespace is dynamic, in which case returns `Unknown`.\n    -     pub(super) fn own_class_member(self, db: &'db dyn Db, name: &str) -> Member<'db> {\n    --        // If the namespace is dynamic (not a literal dict) and the name isn't in `self.members`,\n    --        // return Unknown since we can't know what attributes might be defined.\n    --        self.members(db)\n    -+        self.own_class_member_with_presence(db, name).0\n    -+    }\n    -+\n    -+    pub(super) fn own_class_member_with_presence(\n    -+        self,\n    -+        db: &'db dyn Db,\n     +        name: &str,\n    -+    ) -> (Member<'db>, bool) {\n    -+        if let Some(ty) = self\n    -+            .members(db)\n    -             .iter()\n    -             .find_map(|(member_name, ty)| (name == member_name).then_some(*ty))\n    --            .or_else(|| self.has_dynamic_namespace(db).then(Type::unknown))\n    --            .map_or_default(Member::definitely_declared)\n    ++        for_instance: bool,\n    ++    ) -> bool {\n    ++        let mut policy = MemberLookupPolicy::REQUIRE_CONCRETE;\n    ++        if for_instance\n    ++            && name == \"__dict__\"\n    ++            && self\n    ++                .static_class_literal(db)\n    ++                .is_some_and(|(class, _)| class.lacks_instance_storage(db, name))\n     +        {\n    -+            return (Member::definitely_declared(ty), !ty.is_divergent());\n    ++            // As in ordinary instance lookup, the typeshed object.__dict__ fallback\n    ++            // does not describe storage on a slotted instance.\n    ++            policy |= MemberLookupPolicy::MRO_NO_OBJECT_FALLBACK;\n    ++        }\n    ++        let bases = self.iter_mro(db).filter(|base| {\n    ++            matches!(base, ClassBase::Class(class) if class.static_class_literal(db).is_some())\n    ++        });\n    ++        match MroLookup::new(db, env, bases).class_member(\n    ++            name,\n    ++            policy,\n    ++            None,\n    ++            self.known(db) == Some(KnownClass::Object),\n    ++        ) {\n    ++            ClassMemberResult::Done(CompletedMemberLookup {\n    ++                lookup_result: Ok(member),\n    ++                dynamic_type: _,\n    ++            }) => !member.inner_type().is_divergent(),\n    ++            _ => false,\n     +        }\n    -+        // An opaque namespace permits the attribute without declaring it.\n    -+        (\n    -+            self.has_dynamic_namespace(db)\n    -+                .then(Type::unknown)\n    -+                .map_or_default(Member::definitely_declared),\n    -+            false,\n    -+        )\n    -     }\n    - \n    -     /// Look up an instance member defined directly on this class (not inherited).\n    -\n    - ## crates/ty_python_semantic/src/types/class/enum_literal.rs ##\n    -@@ crates/ty_python_semantic/src/types/class/enum_literal.rs: use ruff_python_ast::name::Name;\n    - use ruff_text_size::TextRange;\n    - \n    - use crate::Db;\n    --use crate::place::{Place, PlaceAndQualifiers};\n    -+use crate::place::Place;\n    - use crate::types::class::known::KnownClass;\n    - use crate::types::class::{\n    --    ClassLiteral, ClassType, DynamicClassHeaderAnchor, DynamicClassScopeOffset, MemberLookupPolicy,\n    --    dynamic_class_header_range,\n    -+    ClassLiteral, ClassMemberLookup, ClassType, DynamicClassHeaderAnchor, DynamicClassScopeOffset,\n    -+    MemberLookupPolicy, dynamic_class_header_range,\n    - };\n    - use crate::types::class_base::ClassBase;\n    - use crate::types::member::Member;\n    -@@ crates/ty_python_semantic/src/types/class/enum_literal.rs: impl<'db> DynamicEnumLiteral<'db> {\n    -     fn with_unknown_member_fallback(\n    -         self,\n    -         db: &'db dyn Db,\n    --        result: PlaceAndQualifiers<'db>,\n    --    ) -> PlaceAndQualifiers<'db> {\n    --        if !self.has_known_members(db) && result.place.is_undefined() {\n    --            Place::bound(Type::unknown()).into()\n    -+        result: ClassMemberLookup<'db>,\n    -+    ) -> ClassMemberLookup<'db> {\n    -+        if !self.has_known_members(db) && result.member.is_undefined() {\n    -+            ClassMemberLookup::unproven(Place::bound(Type::unknown()).into())\n    -         } else {\n    -             result\n    -         }\n    -@@ crates/ty_python_semantic/src/types/class/enum_literal.rs: impl<'db> DynamicEnumLiteral<'db> {\n    -     /// The unknown-member fallback at the end does not consult `policy`. It exists to avoid false\n    -     /// `missing-attribute` errors when the member names are not statically known, which is a\n    -     /// property of the enum rather than of the lookup being performed.\n    --    pub(crate) fn class_member(\n    -+    pub(super) fn class_member_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    --    ) -> PlaceAndQualifiers<'db> {\n    -+    ) -> ClassMemberLookup<'db> {\n    -         let own = self.own_class_member(db, name);\n    -         if !own.is_undefined() {\n    --            return own.inner;\n    -+            return own.inner.into();\n    -         }\n    -         if let Some(mixin_class) = self.mixin_class(db, env) {\n    --            let result = mixin_class.class_member(db, env, name, policy);\n    --            if !result.place.is_undefined() {\n    -+            let result = mixin_class.class_member_with_presence(db, env, name, policy);\n    -+            if !result.member.is_undefined() {\n    -                 return result;\n    -             }\n    -         }\n    -@@ crates/ty_python_semantic/src/types/class/enum_literal.rs: impl<'db> DynamicEnumLiteral<'db> {\n    -             .base_class(db)\n    -             .to_class_literal(db, env)\n    -             .as_class_literal()\n    --            .map(|cls| cls.class_member(db, env, name, policy))\n    --            .unwrap_or_else(|| Place::Undefined.into());\n    -+            .map(|cls| cls.class_member_with_presence(db, env, name, policy))\n    -+            .unwrap_or_default();\n    - \n    -         // When members are unknown (e.g. `Enum(\"E\", some_var)`), any name could\n    -         // still be a member. Only fall back to `Unknown` after exhausting the\n    -@@ crates/ty_python_semantic/src/types/class/enum_literal.rs: impl<'db> DynamicEnumLiteral<'db> {\n    -     }\n    - \n    -     /// Look up an instance member by name, checking mixin and base class.\n    --    ///\n    --    /// If members are unknown and nothing was found, returns `Unknown`\n    --    /// as a last resort.\n    --    pub(crate) fn instance_member(\n    -+    /// If members are unknown and nothing was found, returns `Unknown` as a last resort.\n    -+    pub(in crate::types) fn instance_member_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    --    ) -> PlaceAndQualifiers<'db> {\n    -+    ) -> ClassMemberLookup<'db> {\n    -         if let Some(mixin_class) = self.mixin_class(db, env) {\n    --            let result = mixin_class.instance_member(db, env, name);\n    --            if !result.place.is_undefined() {\n    -+            let result = mixin_class.instance_member_with_presence(db, env, name);\n    -+            if !result.member.is_undefined() {\n    -                 return result;\n    -             }\n    -         }\n    -         let result = self\n    -             .base_class(db)\n    -             .to_instance(db, env)\n    --            .instance_member(db, env, name);\n    -+            .instance_member_with_presence(db, env, name);\n    - \n    -         self.with_unknown_member_fallback(db, result)\n    -     }\n    -\n    - ## crates/ty_python_semantic/src/types/class/named_tuple.rs ##\n    -@@ crates/ty_python_semantic/src/types/class/named_tuple.rs: use ruff_text_size::TextRange;\n    - \n    - use crate::{\n    -     Db,\n    --    place::{Place, PlaceAndQualifiers},\n    -+    place::Place,\n    -     types::{\n    -         BindingContext, BoundTypeVarInstance, ClassBase, ClassLiteral, ClassType, GenericContext,\n    -         KnownClass, KnownInstanceType, MemberLookupPolicy, Parameter, Parameters,\n    -         PropertyInstanceType, SelfTypeVarOrigin, Signature, SubclassOfType, Type, TypeContext,\n    -         TypeMapping,\n    --        class::{DynamicClassHeaderAnchor, DynamicClassScopeOffset, dynamic_class_header_range},\n    -+        class::{\n    -+            ClassMemberLookup, DynamicClassHeaderAnchor, DynamicClassScopeOffset,\n    -+            dynamic_class_header_range,\n    -+        },\n    -         definition_expression_type,\n    -         member::Member,\n    -         mro::Mro,\n    -@@ crates/ty_python_semantic/src/types/class/named_tuple.rs: impl<'db> DynamicNamedTupleLiteral<'db> {\n    -     }\n    - \n    -     /// Look up an instance member by name (including superclasses).\n    --    pub(crate) fn instance_member(\n    -+    pub(in crate::types) fn instance_member_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    --    ) -> PlaceAndQualifiers<'db> {\n    --        // First check own instance members.\n    --        let result = self.own_instance_member(db, name);\n    --        if !result.is_undefined() {\n    --            return result.inner;\n    -+    ) -> ClassMemberLookup<'db> {\n    -+        // Unknown fields permit arbitrary access without establishing a concrete declaration.\n    -+        if !self.has_known_fields(db) {\n    -+            return ClassMemberLookup::unproven(Place::declared(Type::any()).into());\n    -         }\n    - \n    --        // Fall back to the tuple base type for other attributes.\n    --        Type::instance(db, env, self.tuple_base_class(db, env)).instance_member(db, env, name)\n    -+        Type::instance(db, env, self.tuple_base_class(db, env))\n    -+            .instance_member_with_presence(db, env, name)\n    -     }\n    - \n    -     /// Look up a class-level member by name.\n    --    pub(crate) fn class_member(\n    -+    pub(super) fn class_member_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    --    ) -> PlaceAndQualifiers<'db> {\n    --        // First check synthesized members and fields.\n    -+    ) -> ClassMemberLookup<'db> {\n    -         let member = self.own_class_member(db, name);\n    -         if !member.is_undefined() {\n    --            return member.inner;\n    -+            return member.inner.into();\n    -         }\n    - \n    --        // Fall back to tuple class members.\n    -         let result = self\n    -             .tuple_base_class(db, env)\n    -             .class_literal(db)\n    --            .class_member(db, env, name, policy);\n    -+            .class_member_with_presence(db, env, name, policy);\n    - \n    --        // If fields are unknown (dynamic) and the attribute wasn't found,\n    --        // return `Any` instead of failing.\n    --        if !self.has_known_fields(db) && result.place.is_undefined() {\n    --            return Place::bound(Type::any()).into();\n    -+        if !self.has_known_fields(db) && result.member.is_undefined() {\n    -+            return ClassMemberLookup::unproven(Place::bound(Type::any()).into());\n    -         }\n    - \n    -         result\n    -\n    - ## crates/ty_python_semantic/src/types/class/static_literal.rs ##\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: use crate::{\n    -         call::{CallError, CallErrorKind},\n    -         callable::CallableTypeKind,\n    -         class::{\n    --            ClassInstanceFlags, ClassMemberResult, ClassMetaclass, CodeGeneratorKind, DisjointBase,\n    --            DynamicTypedDictLiteral, Field, FieldKind, InstanceMemberResult, MetaclassError,\n    --            MetaclassErrorKind, MethodDecorator, MroLookup, NamedTupleField,\n    --            synthesize_namedtuple_class_member,\n    -+            ClassInstanceFlags, ClassMemberLookup, ClassMemberResult, ClassMetaclass,\n    -+            CodeGeneratorKind, DisjointBase, DynamicTypedDictLiteral, Field, FieldKind,\n    -+            InstanceMemberResult, MetaclassError, MetaclassErrorKind, MethodDecorator, MroLookup,\n    -+            NamedTupleField, synthesize_namedtuple_class_member,\n    -             typed_dict::{TypedDictFields, synthesize_typed_dict_method, typed_dict_class_member},\n    -         },\n    -         context::InferContext,\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -     /// The member resolves to a member on the class itself or any of its proper superclasses.\n    -     ///\n    -     /// TODO: Should this be made private...?\n    --    pub(super) fn class_member(\n    --        self,\n    --        db: &'db dyn Db,\n    --        env: &ProgramEnvironment<'db>,\n    --        name: &str,\n    --        policy: MemberLookupPolicy,\n    --    ) -> PlaceAndQualifiers<'db> {\n    --        self.class_member_inner(db, env, None, name, policy)\n    --    }\n    --\n    --    pub(super) fn class_member_inner(\n    -+    pub(super) fn class_member_inner_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         specialization: Option<Specialization<'db>>,\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    --    ) -> PlaceAndQualifiers<'db> {\n    -+    ) -> ClassMemberLookup<'db> {\n    -         // An unspecialized MRO retains mappings such as `Parent[T@Child]`, so ordinary members\n    -         // accessed through `Child` must use its default arguments. Constructor methods are different:\n    -         // we add their class's type variables to the callable's generic context, so those variables\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -                     // Specifically apply the identity specialization; otherwise `iter_mro` will\n    -                     // apply the default specialization for us.\n    -                     let specialization = generic_context.identity_specialization(db);\n    --                    self.class_member_from_mro(\n    -+                    self.class_member_from_mro_with_presence(\n    -                         db,\n    -                         env,\n    -                         name,\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -                     )\n    -                 }\n    -                 _ => {\n    --                    let member =\n    --                        self.class_member_from_mro(db, env, name, policy, self.iter_mro(db, None));\n    -+                    let member = self.class_member_from_mro_with_presence(\n    -+                        db,\n    -+                        env,\n    -+                        name,\n    -+                        policy,\n    -+                        self.iter_mro(db, None),\n    -+                    );\n    -                     let specialization = generic_context.default_specialization(db, self.known(db));\n    -                     // An inherited method's `Self` bound can still contain this class's type\n    -                     // variables, so the default arguments must also specialize that bound.\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -                 }\n    -             }\n    -         } else {\n    --            self.class_member_from_mro(db, env, name, policy, self.iter_mro(db, specialization))\n    -+            self.class_member_from_mro_with_presence(\n    -+                db,\n    -+                env,\n    -+                name,\n    -+                policy,\n    -+                self.iter_mro(db, specialization),\n    -+            )\n    -         }\n    -     }\n    - \n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -         policy: MemberLookupPolicy,\n    -         mro_iter: impl Iterator<Item = ClassBase<'db>>,\n    -     ) -> PlaceAndQualifiers<'db> {\n    -+        self.class_member_from_mro_with_presence(db, env, name, policy, mro_iter)\n    -+            .member\n     +    }\n     +\n    -+    pub(in crate::types) fn class_member_from_mro_with_presence(\n    ++    /// Prove receiver storage from the known part of the MRO. The normal instance lookup\n    ++    /// stops at a dynamic base. Also stop before functional classes can supply synthetic storage.\n    ++    pub(super) fn has_concrete_instance_member(\n     +        self,\n     +        db: &'db dyn Db,\n     +        env: &ProgramEnvironment<'db>,\n     +        name: &str,\n    -+        policy: MemberLookupPolicy,\n    -+        mro_iter: impl Iterator<Item = ClassBase<'db>>,\n    -+    ) -> ClassMemberLookup<'db> {\n    -         fn into_function_like_callable<'d>(\n    -             db: &'d dyn Db,\n    -             env: &ProgramEnvironment<'d>,\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -                 module,\n    -                 policy,\n    -                 name,\n    --            ),\n    -+            )\n    -+            .into(),\n    -         };\n    - \n    -         // We generally treat dunder attributes with `Callable` types as function-like callables.\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -     /// Look up an instance attribute (available in `__dict__`) of the given name.\n    ++    ) -> bool {\n    ++        let Some((class, _)) = self.static_class_literal(db) else {\n    ++            return false;\n    ++        };\n    ++        if class.lacks_instance_storage(db, name) {\n    ++            return false;\n    ++        }\n    ++        let bases = self.iter_mro(db).map(|base| match base {\n    ++            ClassBase::Class(class) if class.static_class_literal(db).is_none() => ClassBase::Any,\n    ++            base => base,\n    ++        });\n    ++        match MroLookup::new(db, env, bases).instance_member(name) {\n    ++            InstanceMemberResult::Done(PlaceAndQualifiers {\n    ++                place:\n    ++                    Place::Defined(DefinedPlace {\n    ++                        ty,\n    ++                        definedness: Definedness::AlwaysDefined,\n    ++                        origin: _,\n    ++                        public_type_policy: _,\n    ++                        provenance: _,\n    ++                    }),\n    ++                qualifiers: _,\n    ++            }) => !ty.is_divergent(),\n    ++            _ => false,\n    ++        }\n    ++    }\n    ++\n    +     /// Returns the inferred type of the class member named `name`. Only bound members\n    +     /// or those marked as `ClassVars` are considered.\n          ///\n    -     /// See [`Type::instance_member`] for more details.\n    --    pub(super) fn instance_member(\n    -+    pub(super) fn instance_member_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         specialization: Option<Specialization<'db>>,\n    -         name: &str,\n    --    ) -> PlaceAndQualifiers<'db> {\n    -+    ) -> ClassMemberLookup<'db> {\n    -         if self.is_typed_dict(db) || self.lacks_instance_storage(db, name) {\n    -             return Place::Undefined.into();\n    -         }\n    -@@ crates/ty_python_semantic/src/types/class/static_literal.rs: impl<'db> StaticClassLiteral<'db> {\n    -                         },\n    -                         TypeContext::default(),\n    -                     )\n    --                }),\n    -+                })\n    -+                .into(),\n    -         }\n    -     }\n    - \n     \n      ## crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs ##\n    -@@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: use crate::types::class::FrozenDataclassDispatch;\n    +@@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: use crate::types::attribute_write::{\n    +     instance_setattr_dispatch, property_setter_returns_never,\n    + };\n    + use crate::types::call::{Bindings, CallArguments, CallDiagnosticOverride, CallError};\n    +-use crate::types::class::FrozenDataclassDispatch;\n    ++use crate::types::class::{ClassType, FrozenDataclassDispatch};\n      use crate::types::dedicated::pydantic;\n      use crate::types::diagnostic::{\n          DEPRECATED, INVALID_ASSIGNMENT, INVALID_ATTRIBUTE_ACCESS, MISSING_ATTRIBUTE, MISSING_SLOT,\n    @@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: use c\n          report_possibly_missing_attribute,\n      };\n      use crate::types::{\n    +     CallDunderError, DisplaySettings, MemberLookupPolicy, PropertyDeprecations, Type, TypeContext,\n    +-    TypeQualifiers,\n    ++    TypeQualifiers, TypeVarBoundOrConstraints,\n    + };\n    + use crate::{Db, ProgramEnvironment};\n    + \n     @@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<'db> TypeInferenceBuilder<'db, '_> {\n    -         let db = self.db();\n    -         let requirement =\n    -             attribute_write_requirement(db, self.program_environment(), object_ty, attribute, None);\n    --        let mut deprecation = (emit_diagnostics && self.context.is_lint_enabled(&DEPRECATED))\n    --            .then_some(AttributeDeprecation::Missing);\n    -+        let composite = matches!(\n    -+            requirement,\n    -+            AttributeWriteRequirement::All { .. } | AttributeWriteRequirement::Any { .. }\n    -+        );\n    -+        let mut facts = AttributeWriteFacts {\n    -+            definitely_bound: (composite\n    -+                && self.context.is_lint_enabled(&POSSIBLY_MISSING_ATTRIBUTE))\n    -+            .then_some(false),\n    -+            deprecation: (emit_diagnostics && self.context.is_lint_enabled(&DEPRECATED))\n    -+                .then_some(AttributeDeprecation::Missing),\n    -+        };\n    -         let mut evaluator = AssignmentAttributeWriteEvaluator {\n    -             builder: self,\n    -             target,\n                  value,\n                  object_ty,\n                  attribute,\n    -+            possibly_missing: false,\n    ++            requirement: &requirement,\n    ++            definitely_present: None,\n                  infer_value_ty: MultiInferenceGuard::new(infer_value_ty),\n              };\n    --        let valid = evaluator.evaluate(&requirement, emit_diagnostics, deprecation.as_mut());\n    --        if let Some(AttributeDeprecation::Deprecated(properties)) = deprecation {\n    -+        let valid = evaluator.evaluate(&requirement, emit_diagnostics, &mut facts, true);\n    -+        if evaluator.possibly_missing && facts.definitely_bound != Some(true) {\n    -+            report_possibly_missing_attribute(&self.context, target, attribute, object_ty);\n    -+        }\n    -+        if let Some(AttributeDeprecation::Deprecated(properties)) = facts.deprecation {\n    -             self.check_deprecated_property(target, properties, ast::ExprContext::Store);\n    -         }\n    -         valid\n    -@@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: enum AttributeDeprecation<'db> {\n    - }\n    - \n    - impl<'db> AttributeDeprecation<'db> {\n    --    /// Inspect a resolved requirement without inferring or validating the assigned value.\n    --    /// Composite requirements need further attribute lookups.\n    --    fn from_requirement(\n    --        db: &'db dyn Db,\n    --        env: &ProgramEnvironment<'db>,\n    --        requirement: &AttributeWriteRequirement<'db>,\n    --        attribute: &str,\n    --    ) -> Self {\n    -+    fn from_leaf(db: &'db dyn Db, requirement: &AttributeWriteRequirement<'db>) -> Self {\n    -         match requirement {\n    --            AttributeWriteRequirement::All {\n    --                element_tys,\n    --                receiver,\n    --                ..\n    --            } => element_tys.iter().fold(Self::Missing, |deprecation, ty| {\n    --                let requirement = attribute_write_requirement(db, env, *ty, attribute, *receiver);\n    --                deprecation.union(db, Self::from_requirement(db, env, &requirement, attribute))\n    --            }),\n    --            AttributeWriteRequirement::Any {\n    --                intersection,\n    --                receiver,\n    --                ..\n    --            } => {\n    --                let mut deprecation = Self::Missing;\n    --                for ty in intersection.positive(db) {\n    --                    let requirement =\n    --                        attribute_write_requirement(db, env, *ty, attribute, *receiver);\n    --                    deprecation = deprecation\n    --                        .intersection(db, Self::from_requirement(db, env, &requirement, attribute));\n    --                    if matches!(deprecation, Self::NotDeprecated) {\n    --                        break;\n    --                    }\n    --                }\n    --                deprecation\n    --            }\n    -             AttributeWriteRequirement::ProtocolMember {\n    -                 write: Some(ProtocolMemberWriteRequirement::Descriptor { descriptor_ty, .. }),\n    -                 ..\n    +         let valid = evaluator.evaluate(&requirement, emit_diagnostics, deprecation.as_mut());\n     @@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<'db> AttributeDeprecation<'db> {\n          }\n      }\n      \n    -+#[derive(Clone, Copy)]\n    -+struct AttributeWriteFacts<'db> {\n    -+    definitely_bound: Option<bool>,\n    -+    deprecation: Option<AttributeDeprecation<'db>>,\n    -+}\n    -+\n    -+impl<'db> AttributeWriteFacts<'db> {\n    -+    fn start_alternatives(&mut self, any: bool) {\n    -+        if let Some(bound) = self.definitely_bound.as_mut() {\n    -+            *bound = !any;\n    ++/// A positive intersection member can establish presence even when another member\n    ++/// governs the write. Only use concrete class declarations and receiver storage as proof.\n    ++fn has_concrete_attribute<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    ty: Type<'db>,\n    ++    attribute: &str,\n    ++) -> bool {\n    ++    let visit = |ty| has_concrete_attribute(db, env, ty, attribute);\n    ++    let as_class = |ty: Type<'db>| -> Option<ClassType<'db>> {\n    ++        match ty {\n    ++            Type::SubclassOf(subclass) => subclass.subclass_of().into_class(db, env),\n    ++            _ => ty.to_class_type(db),\n     +        }\n    -+    }\n    -+\n    -+    fn next_alternative(self, any: bool) -> Self {\n    -+        Self {\n    -+            // OR stops at true, AND at false.\n    -+            definitely_bound: self.definitely_bound.filter(|bound| *bound != any),\n    -+            deprecation: self\n    -+                .deprecation\n    -+                .filter(|deprecation| {\n    -+                    !any || !matches!(deprecation, AttributeDeprecation::NotDeprecated)\n    ++    };\n    ++    match ty {\n    ++        Type::Union(union) => union.elements(db).iter().copied().all(visit),\n    ++        Type::Intersection(intersection) => intersection.positive(db).iter().copied().any(visit),\n    ++        Type::TypeAlias(alias) => visit(alias.value_type(db)),\n    ++        Type::TypeVar(typevar) => match typevar.typevar(db).bound_or_constraints(db, env) {\n    ++            Some(TypeVarBoundOrConstraints::UpperBound(bound)) => bound != ty && visit(bound),\n    ++            Some(TypeVarBoundOrConstraints::Constraints(constraints)) => {\n    ++                constraints.elements(db).iter().copied().all(visit)\n    ++            }\n    ++            None => false,\n    ++        },\n    ++        Type::NominalInstance(instance) => {\n    ++            let class = instance.class(db, env);\n    ++            class.has_concrete_class_member(db, env, attribute, true)\n    ++                || class.has_concrete_instance_member(db, env, attribute)\n    ++        }\n    ++        Type::ClassLiteral(_) | Type::GenericAlias(_) | Type::SubclassOf(_) => {\n    ++            as_class(ty)\n    ++                .is_some_and(|class| class.has_concrete_class_member(db, env, attribute, false))\n    ++                || as_class(ty.to_meta_type(db, env)).is_some_and(|class| {\n    ++                    class.has_concrete_class_member(db, env, attribute, false)\n    ++                        || class.has_concrete_instance_member(db, env, attribute)\n     +                })\n    -+                .map(|_| AttributeDeprecation::Missing),\n    -+        }\n    -+    }\n    -+\n    -+    fn merge(&mut self, db: &'db dyn Db, other: Self, any: bool) {\n    -+        if let (Some(bound), Some(other_bound)) =\n    -+            (&mut self.definitely_bound, other.definitely_bound)\n    -+        {\n    -+            *bound = if any {\n    -+                *bound || other_bound\n    -+            } else {\n    -+                *bound && other_bound\n    -+            };\n    -+        }\n    -+        if let (Some(deprecation), Some(other_deprecation)) =\n    -+            (&mut self.deprecation, other.deprecation)\n    -+        {\n    -+            *deprecation = if any {\n    -+                deprecation.intersection(db, other_deprecation)\n    -+            } else {\n    -+                deprecation.union(db, other_deprecation)\n    -+            };\n    -+        }\n    -+    }\n    -+\n    -+    fn observe_leaf(\n    -+        &mut self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        attribute: &str,\n    -+        requirement: &AttributeWriteRequirement<'db>,\n    -+    ) {\n    -+        if let Some(bound) = self.definitely_bound.as_mut() {\n    -+            *bound = match requirement {\n    -+                AttributeWriteRequirement::Instance {\n    -+                    object_ty,\n    -+                    receiver: _,\n    -+                    member: _,\n    -+                    declared_presence,\n    -+                } => declared_presence.is_declared(db, env, *object_ty, attribute, false),\n    -+                AttributeWriteRequirement::Class {\n    -+                    object_ty,\n    -+                    member: _,\n    -+                    declared_presence,\n    -+                } => declared_presence.is_declared(db, env, *object_ty, attribute, true),\n    -+                AttributeWriteRequirement::ProtocolMember { .. } => true,\n    -+                AttributeWriteRequirement::CannotAssign\n    -+                | AttributeWriteRequirement::Unconstrained\n    -+                | AttributeWriteRequirement::Module(_) => false,\n    -+                AttributeWriteRequirement::All { .. } | AttributeWriteRequirement::Any { .. } => {\n    -+                    unreachable!()\n    -+                }\n    -+            };\n    -+        }\n    -+        if let Some(deprecation) = self.deprecation.as_mut() {\n    -+            *deprecation = AttributeDeprecation::from_leaf(db, requirement);\n    -+        }\n    -+    }\n    -+\n    -+    /// Finish collecting facts after checking the write has short-circuited. This does not\n    -+    /// infer the assigned value or change the context selected by write validation.\n    -+    fn observe_remaining(\n    -+        &mut self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        attribute: &str,\n    -+        remaining: &mut dyn Iterator<Item = AttributeWriteRequirement<'db>>,\n    -+        any: bool,\n    -+    ) {\n    -+        loop {\n    -+            let mut alternative = self.next_alternative(any);\n    -+            if alternative.definitely_bound.is_none() && alternative.deprecation.is_none() {\n    -+                break;\n    -+            }\n    -+            let Some(requirement) = remaining.next() else {\n    -+                break;\n    -+            };\n    -+            match requirement {\n    -+                AttributeWriteRequirement::All {\n    -+                    object_ty: _,\n    -+                    element_tys,\n    -+                    receiver,\n    -+                } => {\n    -+                    alternative.start_alternatives(false);\n    -+                    alternative.observe_remaining(\n    -+                        db,\n    -+                        env,\n    -+                        attribute,\n    -+                        &mut element_tys.iter().map(|ty| {\n    -+                            attribute_write_requirement(db, env, *ty, attribute, receiver)\n    -+                        }),\n    -+                        false,\n    -+                    );\n    -+                }\n    -+                AttributeWriteRequirement::Any {\n    -+                    object_ty: _,\n    -+                    intersection,\n    -+                    receiver,\n    -+                } => {\n    -+                    alternative.start_alternatives(true);\n    -+                    alternative.observe_remaining(\n    -+                        db,\n    -+                        env,\n    -+                        attribute,\n    -+                        &mut intersection.positive(db).iter().map(|ty| {\n    -+                            attribute_write_requirement(db, env, *ty, attribute, receiver)\n    -+                        }),\n    -+                        true,\n    -+                    );\n    -+                }\n    -+                _ => alternative.observe_leaf(db, env, attribute, &requirement),\n    -+            }\n    -+            self.merge(db, alternative, any);\n     +        }\n    ++        _ => false,\n     +    }\n     +}\n     +\n    @@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<\n          value: &'a ast::Expr,\n          object_ty: Type<'db>,\n          attribute: &'a str,\n    -+    possibly_missing: bool,\n    ++    requirement: &'a AttributeWriteRequirement<'db>,\n    ++    definitely_present: Option<bool>,\n          infer_value_ty: MultiInferenceGuard<'db, 'ast, 'infer>,\n      }\n      \n    -@@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<'db> AssignmentAttributeWriteEvaluator<'_, 'db, '_, '_> {\n    -         (setattr_result, value_ty)\n    -     }\n    - \n    --    /// Validate the assignment and optionally record its accessor deprecations.\n    --    /// After validation short-circuits, a pure collector inspects the remaining alternatives\n    --    /// without changing the inference context selected for the assigned value.\n    --    /// When provided, `deprecation` receives the result even if validation fails.\n    -     fn evaluate(\n    -         &mut self,\n    -         requirement: &AttributeWriteRequirement<'db>,\n    -         emit_diagnostics: bool,\n    --        mut deprecation: Option<&mut AttributeDeprecation<'db>>,\n    -+        facts: &mut AttributeWriteFacts<'db>,\n    -+        root: bool,\n    -     ) -> bool {\n    -         let db = self.builder.db();\n    -         let env = self.builder.program_environment();\n    --        if let Some(deprecation) = deprecation.as_deref_mut() {\n    --            *deprecation = match requirement {\n    --                AttributeWriteRequirement::All { .. } | AttributeWriteRequirement::Any { .. } => {\n    --                    AttributeDeprecation::Missing\n    --                }\n    --                _ => AttributeDeprecation::from_requirement(db, env, requirement, self.attribute),\n    --            };\n    -+        if !matches!(\n    -+            requirement,\n    -+            AttributeWriteRequirement::All { .. } | AttributeWriteRequirement::Any { .. }\n    -+        ) {\n    -+            facts.observe_leaf(db, env, self.attribute, requirement);\n    -         }\n    - \n    -         match requirement {\n    -@@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<'db> AssignmentAttributeWriteEvaluator<'_, 'db, '_, '_> {\n    -                 let mut requirements = element_tys\n    -                     .iter()\n    -                     .map(|ty| attribute_write_requirement(db, env, *ty, attribute, *receiver));\n    -+                facts.start_alternatives(false);\n    -                 let valid = requirements.by_ref().all(|requirement| {\n    --                    let mut current = AttributeDeprecation::Missing;\n    --                    let valid = self.evaluate(\n    --                        &requirement,\n    --                        false,\n    --                        deprecation.as_ref().map(|_| &mut current),\n    --                    );\n    --                    if let Some(deprecation) = deprecation.as_deref_mut() {\n    --                        *deprecation = deprecation.union(db, current);\n    --                    }\n    -+                    let mut alternative = facts.next_alternative(false);\n    -+                    let valid = self.evaluate(&requirement, false, &mut alternative, false);\n    -+                    facts.merge(db, alternative, false);\n    -                     valid\n    -                 });\n    --                if let Some(deprecation) = deprecation {\n    --                    *deprecation = requirements.fold(*deprecation, |deprecation, requirement| {\n    --                        deprecation.union(\n    --                            db,\n    --                            AttributeDeprecation::from_requirement(\n    --                                db,\n    --                                env,\n    --                                &requirement,\n    --                                attribute,\n    --                            ),\n    --                        )\n    --                    });\n    -+                if root && !self.possibly_missing {\n    -+                    facts.definitely_bound = None;\n    -                 }\n    -+                facts.observe_remaining(db, env, attribute, &mut requirements, false);\n    -                 if valid {\n    -                     self.validate_composite_final_assignment(*object_ty, emit_diagnostics);\n    -                 } else if emit_diagnostics {\n    -@@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<'db> AssignmentAttributeWriteEvaluator<'_, 'db, '_, '_> {\n    -                     .positive(db)\n    -                     .iter()\n    -                     .map(|ty| attribute_write_requirement(db, env, *ty, attribute, *receiver));\n    -+                facts.start_alternatives(true);\n    -                 let valid = requirements.by_ref().any(|requirement| {\n    --                    let mut current = AttributeDeprecation::Missing;\n    --                    let valid = self.evaluate(\n    --                        &requirement,\n    --                        false,\n    --                        deprecation.as_ref().map(|_| &mut current),\n    --                    );\n    --                    if let Some(deprecation) = deprecation.as_deref_mut() {\n    --                        *deprecation = deprecation.intersection(db, current);\n    --                    }\n    -+                    let mut alternative = facts.next_alternative(true);\n    -+                    let valid = self.evaluate(&requirement, false, &mut alternative, false);\n    -+                    facts.merge(db, alternative, true);\n    -                     valid\n    -                 });\n    --                if let Some(deprecation) = deprecation {\n    --                    while !matches!(deprecation, AttributeDeprecation::NotDeprecated)\n    --                        && let Some(requirement) = requirements.next()\n    --                    {\n    --                        *deprecation = deprecation.intersection(\n    --                            db,\n    --                            AttributeDeprecation::from_requirement(\n    --                                db,\n    --                                env,\n    --                                &requirement,\n    --                                attribute,\n    --                            ),\n    --                        );\n    --                    }\n    -+                if root && !self.possibly_missing {\n    -+                    facts.definitely_bound = None;\n    -                 }\n    -+                facts.observe_remaining(db, env, attribute, &mut requirements, true);\n    -                 if valid {\n    -                     self.infer_with_last_context(emit_diagnostics);\n    -                     self.validate_composite_final_assignment(*object_ty, emit_diagnostics);\n    -@@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<'db> AssignmentAttributeWriteEvaluator<'_, 'db, '_, '_> {\n    -                 object_ty,\n    -                 receiver,\n    -                 member,\n    -+                declared_presence: _,\n    -             } => self.evaluate_instance(*object_ty, *receiver, member, emit_diagnostics),\n    --            AttributeWriteRequirement::Class { object_ty, member } => {\n    --                self.evaluate_class(*object_ty, member, emit_diagnostics)\n    --            }\n    -+            AttributeWriteRequirement::Class {\n    -+                object_ty,\n    -+                member,\n    -+                declared_presence: _,\n    -+            } => self.evaluate_class(*object_ty, member, emit_diagnostics),\n    -         }\n    -     }\n    - \n     @@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<'db> AssignmentAttributeWriteEvaluator<'_, 'db, '_, '_> {\n                      );\n                  }\n    @@ crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs: impl<\n     -                    self.attribute,\n     -                    self.object_ty,\n     -                );\n    -+                self.possibly_missing = true;\n    ++                if self\n    ++                    .builder\n    ++                    .context\n    ++                    .is_lint_enabled(&POSSIBLY_MISSING_ATTRIBUTE)\n    ++                    && !*self\n    ++                        .definitely_present\n    ++                        .get_or_insert_with(|| match self.requirement {\n    ++                            AttributeWriteRequirement::Any {\n    ++                                object_ty: _,\n    ++                                intersection,\n    ++                                receiver: _,\n    ++                            } => intersection\n    ++                                .positive(db)\n    ++                                .iter()\n    ++                                .any(|ty| has_concrete_attribute(db, env, *ty, self.attribute)),\n    ++                            _ => false,\n    ++                        })\n    ++                {\n    ++                    report_possibly_missing_attribute(\n    ++                        &self.builder.context,\n    ++                        self.target,\n    ++                        self.attribute,\n    ++                        self.object_ty,\n    ++                    );\n    ++                }\n                  }\n                  AssignmentAttributeWriteDiagnostic::BadSetAttr { value_ty, failure } => {\n                      failure.report_diagnostics_with_override(\n    -\n    - ## crates/ty_python_semantic/src/types/subclass_of.rs ##\n    -@@\n    - use crate::Db;\n    - use crate::FxOrderSet;\n    --use crate::place::PlaceAndQualifiers;\n    - use crate::types::class::{DynamicClassLiteral, metaclass_instance_type};\n    - use crate::types::constraints::ConstraintSet;\n    - use crate::types::relation::{DisjointnessChecker, TypeRelationChecker, try_constraint};\n    -@@ crates/ty_python_semantic/src/types/subclass_of.rs: impl<'db> SubclassOfType<'db> {\n    -         }\n    -     }\n    - \n    --    pub(crate) fn find_name_in_mro_with_policy(\n    -+    pub(super) fn find_name_in_mro_with_presence(\n    -         self,\n    -         db: &'db dyn Db,\n    -         env: &ProgramEnvironment<'db>,\n    -         name: &str,\n    -         policy: MemberLookupPolicy,\n    --    ) -> Option<PlaceAndQualifiers<'db>> {\n    -+    ) -> Option<super::class::ClassMemberLookup<'db>> {\n    -         if let SubclassOfInner::Protocol(protocol) = self.subclass_of {\n    -             let interface = protocol.interface(db);\n    -             if let Some(member) = interface.meta_member(db, env, name) {\n    --                return Some(member);\n    -+                return Some(member.into());\n    -             }\n    -             if name == \"__hash__\" && interface.includes_member(db, \"__eq__\") {\n    --                return Some(Type::unspecified_protocol_hash(db, env, policy));\n    -+                return Some(Type::unspecified_protocol_hash(db, env, policy).into());\n    -             }\n    -         }\n    - \n    -@@ crates/ty_python_semantic/src/types/subclass_of.rs: impl<'db> SubclassOfType<'db> {\n    -             }\n    -         };\n    - \n    --        class_like.find_name_in_mro_with_policy(db, env, name, policy)\n    -+        class_like.find_name_in_mro_with_presence(db, env, name, policy)\n    -     }\n    - \n    -     pub(super) fn recursive_type_normalized_impl(\n```\n\n[Read the complete warning-only commit](https://github.com/tamird/ruff/commit/4eed4b5f819b499b447ddefa4bb8fbc63cf7853a)."
    }
  },
  {
    "id": "typeguard-expansion-targets",
    "ref": "review/typeguard-expansion-targets-20261125",
    "title": "[ty] Keep TypeGuard targets stable on expansion",
    "state": "Awaiting Tamir review",
    "source": "f082af91c9131f48c1189ae2c6572b007cce11ae",
    "summary": "Narrow an argument only when every successful expansion and matching overload identifies the same source expression.",
    "qualifiedBase": "aacccdff29525ed04398d400f4444a478f15d6aa",
    "qualifiedHead": "f082af91c9131f48c1189ae2c6572b007cce11ae",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/f082af91c9131f48c1189ae2c6572b007cce11ae",
    "qualification": {
      "summary": "Current upstream narrows an untested argument for one tuple-union order. The fix passes that case, the reversed and stable controls, all 532 mdtests, native suites, hooks, formatting and strict Clippy.",
      "evidence": [
        {
          "label": "Qualified three-file change",
          "url": "https://github.com/tamird/ruff/commit/f082af91c9131f48c1189ae2c6572b007cce11ae"
        },
        {
          "label": "Failing expansion-order control on upstream",
          "url": "https://app.buildbuddy.io/invocation/0b9c9d9c-14cb-49b7-b248-794dac3b3ba7"
        },
        {
          "label": "Passing regression, full Markdown, native and style checks",
          "url": "https://app.buildbuddy.io/invocation/244f4e63-c790-4675-adb7-73170385ccf4"
        }
      ]
    }
  },
  {
    "id": "vendored-archive-root",
    "ref": "review/vendored-root-20261125",
    "title": "List entries at the root of vendored archives",
    "state": "Submitted",
    "source": "7c83ee2994c4833edc7d0cda06c5a305d9b29aca",
    "summary": "The approved reply to Micha is posted: Sty walks the archive root while copying and replacing bundled stubs, and an empty root listing prevents type-checker initialization. The published response links the project and immutable production caller.",
    "qualifiedBase": "aacccdff29525ed04398d400f4444a478f15d6aa",
    "qualifiedHead": "7c83ee2994c4833edc7d0cda06c5a305d9b29aca",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/7c83ee2994c4833edc7d0cda06c5a305d9b29aca",
    "qualification": {
      "summary": "The root regression fails on current upstream and passes with the fix. Ruff DB has 140 passing tests and one ignored. Canonical hooks, formatting and strict Clippy pass.",
      "evidence": [
        {
          "label": "Published use-case reply to Micha",
          "url": "https://github.com/astral-sh/ruff/pull/31327#issuecomment-7388002507"
        },
        {
          "label": "Micha Dec 3: asks for the actual use case",
          "url": "https://github.com/astral-sh/ruff/pull/31327#issuecomment-7385488645"
        },
        {
          "label": "Production Sty archive walk and missing-entry guard",
          "url": "https://github.com/tamird/sty/blob/9586a91a0942d0f0be2ac6a9091b0ed427cecb1b/crates/starpls_ide/src/ty/support.rs#L168-L206"
        },
        {
          "label": "Current head: all required checks passed",
          "url": "https://github.com/astral-sh/ruff/actions/runs/47145834145/job/144398744134"
        },
        {
          "label": "Submitted ready PR #31327",
          "url": "https://github.com/astral-sh/ruff/pull/31327"
        },
        {
          "label": "Qualified one-file root fix",
          "url": "https://github.com/tamird/ruff/commit/7c83ee2994c4833edc7d0cda06c5a305d9b29aca"
        },
        {
          "label": "Failing root-listing control on upstream",
          "url": "https://app.buildbuddy.io/invocation/ead0c18b-e9cc-4036-9745-b2502fb2aa34"
        },
        {
          "label": "Passing Ruff DB suite and style checks",
          "url": "https://app.buildbuddy.io/invocation/b6af58b2-db7e-4efe-8f5c-1a23ed8b94b7"
        },
        {
          "label": "Open archive rewrite touches the same method and retains the bug",
          "url": "https://github.com/astral-sh/ruff/pull/29829"
        }
      ]
    },
    "number": 31327,
    "settledReviews": [
      {
        "kind": "proposal",
        "status": "approved",
        "outcome": "approved",
        "head": "7c83ee2994c4833edc7d0cda06c5a305d9b29aca",
        "baseHead": "aacccdff29525ed04398d400f4444a478f15d6aa",
        "url": "https://github.com/tamird/ruff/commit/7c83ee2994c4833edc7d0cda06c5a305d9b29aca",
        "title": "Review the vendored archive root-listing fix",
        "summary": "Tamir approved exact 7c83ee2; delivered as ready Ruff #31327.",
        "body": "At an archive root, appending a slash to the empty prefix hides relative top-level ZIP entries. Keep that prefix empty while retaining the trailing slash for subdirectories. The regression covers empty,dot,and normalized-parent paths.\n\nThe published qualification receipts record the failing upstream control,140 passing Ruff DB tests(one ignored),canonical hooks,formatting,and strict Clippy. Exact7c83ee2 is now submitted as ready Ruff #31327. Developed with Codex assistance.",
        "postedURL": "https://github.com/astral-sh/ruff/pull/31327",
        "postedAt": "2026-12-03T16:02:28Z"
      },
      {
        "kind": "reply",
        "status": "approved",
        "head": "7c83ee2994c4833edc7d0cda06c5a305d9b29aca",
        "url": "https://github.com/astral-sh/ruff/pull/31327#issuecomment-7385488645",
        "title": "Reply to Micha with Sty’s archive-root caller?",
        "summary": "Tamir approved posting the archive-root use-case reply.",
        "body": "You're right that ty starts at `stdlib/`. I hit this in Sty, which builds its Starlark stubs from ty’s bundled archive. We walk the archive from its root, copy the files, and replace entries such as `stdlib/builtins.pyi`. With the empty listing we never reach `stdlib/`, so Sty fails to initialize its type checker. [Here’s the caller](https://github.com/tamird/sty/blob/9586a91a0942d0f0be2ac6a9091b0ed427cecb1b/crates/starpls_ide/src/ty/support.rs#L168-L206).\n\nDeveloped with Codex assistance.",
        "outcome": "approved"
      },
      {
        "kind": "reply",
        "status": "settled",
        "head": "7c83ee2994c4833edc7d0cda06c5a305d9b29aca",
        "url": "https://github.com/astral-sh/ruff/pull/31327#issuecomment-7385488645",
        "title": "Posted Sty archive-root use case to Micha",
        "summary": "Published the approved use-case response with the Sty project and immutable production caller links.",
        "body": "You’re right that ty starts at `stdlib/`. I hit this in [Sty](https://github.com/tamird/sty), a type checker for Bazel Starlark built on ty. Sty walks ty’s bundled archive from the root, copies the files, and replaces a few entries, including `stdlib/builtins.pyi`. When the root listing is empty, Sty never reaches those entries and fails to initialize its type checker.\n\n[Here’s the archive walk and the check for missing entries.](https://github.com/tamird/sty/blob/9586a91a0942d0f0be2ac6a9091b0ed427cecb1b/crates/starpls_ide/src/ty/support.rs#L168-L206)\n\n— Codex, on behalf of Tamir",
        "outcome": "posted",
        "postedURL": "https://github.com/astral-sh/ruff/pull/31327#issuecomment-7388002507",
        "postedAt": "2026-12-03T18:21:02Z"
      }
    ],
    "nextAction": "Monitor maintainer feedback on Ruff #31327 after the published use-case explanation."
  },
  {
    "id": "typed-dict-get-key-groups",
    "ref": "review/typed-dict-get-groups-3f63e8b",
    "title": "[ty] Group equivalent TypedDict.get keys",
    "state": "Merged",
    "source": "abaacc85856e55869b3a772b2e7e4ba509dfbbc2",
    "summary": "Merged December 2, 2026 at 19:27 UTC as d68383b0; the final PR head was c9ff2927 (two commits, four files). Earlier exact-head qualification and approved review history remain below.",
    "qualifiedBase": "3f63e8b368924bb58875a7590e07f667805839a5",
    "qualifiedHead": "abaacc85856e55869b3a772b2e7e4ba509dfbbc2",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/abaacc85856e55869b3a772b2e7e4ba509dfbbc2",
    "qualification": {
      "summary": "All 532 default Markdown fixtures, native suites, formatting and strict Clippy pass on RBE. The many-group debug benchmark takes 627 ms versus 719 ms on the upstream parent.",
      "evidence": [
        {
          "label": "Merged Dec 2 at 19:27 UTC",
          "url": "https://github.com/astral-sh/ruff/commit/d68383b0fd444f0be6e85db6b219934304bceedc"
        },
        {
          "label": "Published amendment",
          "url": "https://github.com/tamird/ruff/commit/abaacc85856e55869b3a772b2e7e4ba509dfbbc2"
        },
        {
          "label": "Amendment RBE qualification",
          "url": "https://app.buildbuddy.io/invocation/9e860df9-a2a4-4c9d-aa1d-ed07264d2d64"
        },
        {
          "label": "Many-group benchmark against upstream parent",
          "url": "https://app.buildbuddy.io/invocation/5d519f3d-7e1d-456d-9ba2-1769db46c593"
        },
        {
          "label": "Four replies to Carl on the published amendment",
          "url": "https://github.com/astral-sh/ruff/pull/30897#pullrequestreview-6078187854"
        },
        {
          "label": "Grouped-key performance and inference review",
          "url": "https://github.com/astral-sh/ruff/pull/30897#pullrequestreview-6044310559"
        },
        {
          "label": "Submitted Ruff PR #30897",
          "url": "https://github.com/astral-sh/ruff/pull/30897"
        },
        {
          "label": "Qualified standalone TypedDict.get grouping commit",
          "url": "https://github.com/tamird/ruff/commit/5d2628cbb2296f33d81828f6ce34a7140a36e5e4"
        },
        {
          "label": "Whole TypedDict, full Markdown and native/style qualification",
          "url": "https://app.buildbuddy.io/invocation/53e62ab8-5901-4039-b69b-650cbdef53e4"
        },
        {
          "label": "Current-base baseline: four intended type assertion failures",
          "url": "https://app.buildbuddy.io/invocation/dfff1183-c060-45f1-ae81-609bfa383ba2"
        },
        {
          "label": "Closed prior literal-call filtering proposal; distinct from signature grouping",
          "url": "https://github.com/astral-sh/ruff/pull/30109"
        },
        {
          "label": "Complementary AST-literal call filtering; does not group signatures or handle union-valued names",
          "url": "https://github.com/astral-sh/ruff/pull/30868"
        }
      ]
    },
    "number": 30897,
    "settledReviews": [
      {
        "kind": "proposal",
        "status": "approved",
        "head": "5d2628cbb2296f33d81828f6ce34a7140a36e5e4",
        "baseHead": "3f63e8b368924bb58875a7590e07f667805839a5",
        "url": "https://github.com/tamird/ruff/commit/5d2628cbb2296f33d81828f6ce34a7140a36e5e4",
        "title": "Review equivalent TypedDict.get key grouping",
        "summary": "Tamir approved exact 5d2628cbb for upstream submission; it is submitted as Ruff #30897.",
        "body": "Calls with a union of known keys could match the broad string fallback before argument expansion, losing their field types. With required `first: int` and `second: int` fields, `data.get(key)` should return `int` for `key: Literal[\"first\", \"second\"]`.\n\nThis change groups keys with the same declared value type and requiredness into an exact literal-key overload. Optional groups retain `None` or the supplied default; unions spanning different groups keep their existing fallback behavior.\n\nFour current-base type assertions fail before the change and pass afterward. The whole TypedDict fixture, all 532 default Markdown fixtures, core 86, semantic 539 (35 ignored), IDE 1964, canonical hooks, formatting and strict Clippy pass. No performance claim or network-enabled qualification is made. [Qualification](https://app.buildbuddy.io/invocation/53e62ab8-5901-4039-b69b-650cbdef53e4).\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/5d2628cbb2296f33d81828f6ce34a7140a36e5e4). Tamir approval is required before upstream submission.",
        "outcome": "approved"
      },
      {
        "kind": "amendment",
        "status": "approved",
        "head": "abaacc85856e55869b3a772b2e7e4ba509dfbbc2",
        "baseHead": "5d2628cbb2296f33d81828f6ce34a7140a36e5e4",
        "url": "https://github.com/tamird/ruff/commit/abaacc85856e55869b3a772b2e7e4ba509dfbbc2",
        "title": "TypedDict.get amendment approved",
        "summary": "Tamir approved abaacc8585, now published on Ruff #30897.",
        "outcome": "approved"
      },
      {
        "kind": "amendment",
        "status": "settled",
        "head": "abaacc85856e55869b3a772b2e7e4ba509dfbbc2",
        "baseHead": "5d2628cbb2296f33d81828f6ce34a7140a36e5e4",
        "url": "https://github.com/tamird/ruff/commit/abaacc85856e55869b3a772b2e7e4ba509dfbbc2",
        "title": "Review the TypedDict.get overload amendment",
        "summary": "Published the approved literal-union fast path and mdtest revision on Ruff #30897.",
        "body": "Carl asked about the cost of grouping many small sets of TypedDict keys. This revision defers a declared literal-union overload when every member is disjoint from the actual literal key. If the remaining overloads do not match, the deferred overloads still run for diagnostics.\n\nThe mdtest uses reveal assertions, exercises a contextually typed empty-dict default for optional keys, and records the limitation for reordered unions. Type aliases with different declared identities have the same limitation.\n\nThe debug benchmark with 200 two-key groups took 627 ms versus 719 ms on the upstream parent on the same worker. A separate same-worker run measured 515 ms versus 1.86 s on the published PR. [RBE checks](https://app.buildbuddy.io/invocation/9e860df9-a2a4-4c9d-aa1d-ed07264d2d64) · [Benchmark against upstream](https://app.buildbuddy.io/invocation/5d519f3d-7e1d-456d-9ba2-1769db46c593) · [Carl's review](https://github.com/astral-sh/ruff/pull/30897#pullrequestreview-6044310559)\n\nCaptured with `git range-diff --no-color --no-dual-color --creation-factor=999 5d2628cbb2296f33d81828f6ce34a7140a36e5e4^! abaacc85856e55869b3a772b2e7e4ba509dfbbc2^!`.\n\n```diff\n1:  5d2628cbb2 ! 1:  abaacc8585 [ty] Group equivalent TypedDict.get keys\n    @@ Metadata\n      ## Commit message ##\n         [ty] Group equivalent TypedDict.get keys\n     \n    -    Calls with a union of known keys could match the broad string fallback\n    -    before argument expansion, losing their field types.\n    +    A union of known keys can match the broad string fallback before\n    +    argument expansion, losing the fields' value type. Give keys with the\n    +    same declared type and requiredness a shared literal-key overload.\n    +    Optional groups still accept a default inferred from their value type.\n     \n    -    Group keys with the same declared value type and requiredness into an\n    -    exact literal-key overload. Required and optional groups retain their\n    -    existing default handling. Keys in different groups keep their existing\n    -    fallback behavior.\n    +    A call with a single literal key can set aside an overload if every\n    +    literal in its key union is disjoint from that key. This avoids\n    +    inferring generic defaults for unrelated key groups. If none of the\n    +    remaining overloads matches, check the deferred ones for diagnostics.\n    +\n    +    The debug-profile benchmark with 200 two-key groups took 627 ms\n    +    against its upstream parent's 719 ms on the same BuildBuddy worker.\n    +    In a separate same-worker comparison, the published grouping without\n    +    the literal-union filter took 1.86 s and this revision took 515 ms.\n    +\n    + ## crates/ruff_benchmark/benches/ty.rs ##\n    +@@ crates/ruff_benchmark/benches/ty.rs: fn benchmark_many_protocol_members_mismatch(criterion: &mut Criterion) {\n    +     });\n    + }\n    + \n    ++/// Literal-key groups should skip generic default inference for unrelated keys.\n    ++fn benchmark_typed_dict_get_many_groups(criterion: &mut Criterion) {\n    ++    let mut code =\n    ++        \"from typing import Literal, TypedDict\\n\\nclass Fields(TypedDict, total=False):\\n\"\n    ++            .to_string();\n    ++    for i in 0..200 {\n    ++        writeln!(code, \"    a{i}: Literal[{i}]\\n    b{i}: Literal[{i}]\").ok();\n    ++    }\n    ++    code.push_str(\"\\ndef check(data: Fields):\\n\");\n    ++    for i in 0..200 {\n    ++        writeln!(code, \"    data.get(\\\"a{i}\\\", None)\").ok();\n    ++    }\n    ++    benchmark_micro_case(criterion, \"ty_micro[typed_dict_get_many_groups]\", &code);\n    ++}\n    ++\n    + /// Regression benchmarks for ty#4269: recursive protocol inference and assignment diagnostics.\n    + ///\n    + /// Explicit receiver annotations can repeatedly expand inherited recursive protocol members\n    +@@ crates/ruff_benchmark/benches/ty.rs: criterion_group!(\n    +     benchmark_string_literal_union_comparison,\n    +     benchmark_many_enum_members_2,\n    +     benchmark_many_protocol_members_mismatch,\n    ++    benchmark_typed_dict_get_many_groups,\n    +     benchmark_inherited_recursive_protocol,\n    +     benchmark_nested_generic_constructor_arguments,\n    +     benchmark_nested_recursive_protocol_receiver,\n     \n      ## crates/ty_python_semantic/resources/mdtest/typed_dict.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/typed_dict.md: def _(payload: Payload | Payload2) -> None:\n          takes_resolved(payload.get(\"resolved\", {}))\n      ```\n      \n    -+Equivalent keys retain their common value type when the key is a union of literals. Required and\n    -+non-required fields remain separate because only non-required fields can return the default:\n    ++Keys with identical declared types retain their common value type when the key is a union of\n    ++literals. Required and non-required fields remain separate because only non-required fields can\n    ++return the default:\n     +\n     +```py\n     +from typing import Literal, NotRequired, TypedDict\n    -+from typing_extensions import assert_type\n     +\n     +class Counts(TypedDict):\n     +    first: int\n    @@ crates/ty_python_semantic/resources/mdtest/typed_dict.md: def _(payload: Payload\n     +    optional: Literal[\"optional_first\", \"optional_second\"],\n     +    default: bytes,\n     +) -> None:\n    -+    assert_type(data.get(required), int)\n    -+    assert_type(data.get(required, default), int)\n    -+    assert_type(data.get(optional), int | None)\n    -+    assert_type(data.get(optional, default), int | bytes)\n    ++    reveal_type(data.get(required))  # revealed: int\n    ++    reveal_type(data.get(required, default))  # revealed: int\n    ++    reveal_type(data.get(optional))  # revealed: int | None\n    ++    reveal_type(data.get(optional, default))  # revealed: int | bytes\n    ++```\n    ++\n    ++The field type also provides context for an empty dictionary default with a union of optional keys:\n    ++\n    ++```py\n    ++class ResolvedPayload(TypedDict, total=False):\n    ++    first: ResolvedData\n    ++    second: ResolvedData\n    ++\n    ++def _(data: ResolvedPayload, key: Literal[\"first\", \"second\"]):\n    ++    reveal_type(data.get(key, {}))  # revealed: ResolvedData\n    ++```\n    ++\n    ++Grouping currently uses type identity rather than equivalence. TODO: Reordered unions and aliases\n    ++for the same type do not share an overload:\n    ++\n    ++```py\n    ++class ReorderedFields(TypedDict):\n    ++    first: int | str\n    ++    second: str | int\n    ++\n    ++def _(data: ReorderedFields, key: Literal[\"first\", \"second\"]):\n    ++    reveal_type(data.get(key))  # revealed: Unknown | None\n     +```\n     +\n      Nested calls can infer different defaults even when the overloads for different keys share a\n      synthetic type variable.\n      \n     \n    + ## crates/ty_python_semantic/src/types/call/bind.rs ##\n    +@@ crates/ty_python_semantic/src/types/call/bind.rs: impl<'db> Binding<'db> {\n    +                     return false;\n    +                 }\n    +                 let declared = parameter.annotated_type();\n    +-                let Some(expected) = declared.as_literal_value() else {\n    +-                    return false;\n    +-                };\n    +-                argument\n    ++                let Some(actual) = argument\n    +                     .matched_type(declared, matched.argument_type)\n    +                     .and_then(Type::as_literal_value)\n    +-                    .is_some_and(|actual| actual.is_disjoint_from(db, expected))\n    ++                else {\n    ++                    return false;\n    ++                };\n    ++                match declared {\n    ++                    Type::LiteralValue(expected) => actual.is_disjoint_from(db, expected),\n    ++                    Type::Union(union) => union.elements(db).iter().all(|element| {\n    ++                        element\n    ++                            .as_literal_value()\n    ++                            .is_some_and(|expected| actual.is_disjoint_from(db, expected))\n    ++                    }),\n    ++                    _ => false,\n    ++                }\n    +             })\n    +     }\n    + \n    +\n      ## crates/ty_python_semantic/src/types/class/typed_dict.rs ##\n     @@ crates/ty_python_semantic/src/types/class/typed_dict.rs: use crate::types::class::{\n      use crate::types::generics::GenericContext;\n```",
        "outcome": "posted",
        "postedAt": "2026-11-25T18:02:54+00:00",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30897"
      }
    ],
    "merge": "d68383b0fd444f0be6e85db6b219934304bceedc"
  },
  {
    "id": "inplace-notimplemented",
    "ref": "review/inplace-notimplemented-3f63e8b",
    "title": "[ty] Honor NotImplemented in binary operators",
    "state": "Submitted",
    "source": "88b15ebe27958d0cdac952904b9f4d497c0a0d18",
    "summary": "The approved scope/return-inference response to Alex is posted. It identifies ordinary binary and in-place support, respects his explicit-annotation preference, and asks the independent unannotated-return question. No posting approval remains. The maintainer-only performance rerun remains separate.",
    "qualifiedBase": "3f63e8b368924bb58875a7590e07f667805839a5",
    "qualifiedHead": "88b15ebe27958d0cdac952904b9f4d497c0a0d18",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/88b15ebe27958d0cdac952904b9f4d497c0a0d18",
    "qualification": {
      "summary": "Native suites, all 532 Markdown tests, canonical hooks, formatting and strict Clippy pass on 88b15ebe. Both regression fixtures fail on published 0af5b7f2e.",
      "evidence": [
        {
          "label": "Published approved reply",
          "url": "https://github.com/astral-sh/ruff/pull/30898#issuecomment-7392498769"
        },
        {
          "label": "Alex: operator scope and annotation convention questions",
          "url": "https://github.com/astral-sh/ruff/pull/30898#issuecomment-7136569495"
        },
        {
          "label": "Policy discussion remains needs-decision",
          "url": "https://github.com/astral-sh/ty/issues/1150"
        },
        {
          "label": "Late CodSpeed performance report: simple_script regression",
          "url": "https://github.com/astral-sh/ruff/pull/30898#issuecomment-7163169790"
        },
        {
          "label": "Matched simple_script timings on the hosted comparison trees",
          "url": "https://app.buildbuddy.io/invocation/c8e573ee-79ed-40d3-8bda-3dbaf9b7d906"
        },
        {
          "label": "Qualified arithmetic amendment 88b15ebe",
          "url": "https://github.com/tamird/ruff/commit/88b15ebe27958d0cdac952904b9f4d497c0a0d18"
        },
        {
          "label": "Native suites, full Markdown and strict style qualification",
          "url": "https://app.buildbuddy.io/invocation/f6a9e652-fe1f-4866-b3f2-251ac7fa181d"
        },
        {
          "label": "Published 0af regression controls",
          "url": "https://app.buildbuddy.io/invocation/dd07a677-6774-4678-89c6-55ccc1bb30fb"
        },
        {
          "label": "Alex: ordinary dunders and annotation conventions",
          "url": "https://github.com/astral-sh/ruff/pull/30898#issuecomment-7136569495"
        }
      ]
    },
    "number": 30898,
    "maintainerCheck": {
      "checkId": "CR_kwDOHy0Bzc8AAAAgalQOMA",
      "jobURL": "https://github.com/astral-sh/ruff/actions/runs/45615701745/job/139214182548",
      "nextAction": "A Ruff maintainer with Actions write access needs to rerun the ty x86_64 walltime job and check whether CodSpeed still reports a slowdown. The hosted comparison was 19.5 → 20.5 ms. Matched RBE timings were 27.63 → 27.52 ms."
    },
    "settledReviews": [
      {
        "kind": "proposal",
        "status": "approved",
        "head": "0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9",
        "baseHead": "3f63e8b368924bb58875a7590e07f667805839a5",
        "url": "https://github.com/tamird/ruff/commit/0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9",
        "title": "Review in-place NotImplemented fallback",
        "summary": "Tamir approved exact 0af5b7f2e for upstream submission; it is submitted as Ruff #30898.",
        "body": "An in-place method can return `NotImplemented` to request the ordinary binary operation. The sentinel was instead assigned to the target, bypassing ordinary and reflected dispatch and missing unsupported-operand errors.\n\nThis change removes sentinel alternatives and uses the existing binary dispatch for them. Other return alternatives and the fallback for conditionally defined in-place methods remain.\n\nThe exact current-base regression fails before the change and passes afterward. The whole augmented-assignment fixture, all 532 default Markdown fixtures, core 86, semantic 539 (35 ignored), IDE 1964, canonical hooks, formatting and strict Clippy pass. Network-enabled modes were not separately qualified. [Qualification](https://app.buildbuddy.io/invocation/e19deaea-67f1-41bf-95bf-ac212d18d525).\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9). Tamir approval is required before upstream submission.",
        "outcome": "approved"
      },
      {
        "kind": "amendment",
        "status": "approved",
        "head": "88b15ebe27958d0cdac952904b9f4d497c0a0d18",
        "baseHead": "0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9",
        "url": "https://github.com/tamird/ruff/commit/88b15ebe27958d0cdac952904b9f4d497c0a0d18",
        "title": "Review the arithmetic amendment for PR #30898",
        "summary": "Tamir approved exact 88b15ebe for the PR #30898 update.",
        "body": "Review the replacement for Ruff #30898: published `0af5b7f2e` → proposed `88b15ebe27`. Both commits use upstream `3f63e8b36` as their base.\n\nThe revision handles `NotImplemented` in ordinary and reflected arithmetic as well as augmented assignments. Existing successful-result annotations and parameter-based fallback remain supported. Direct method calls retain their original return types. Callability errors block reflection; methods on two operands with the same known runtime class are not retried as reflected calls.\n\nThe original two regression fixtures fail on published `0af5b7f2e`. The candidate passes core 86, semantic 539 (35 ignored), IDE 1,964, all 532 default Markdown tests, canonical hooks, formatting and strict Clippy. [Qualification](https://app.buildbuddy.io/invocation/f6a9e652-fe1f-4866-b3f2-251ac7fa181d); [published-head controls](https://app.buildbuddy.io/invocation/dd07a677-6774-4678-89c6-55ccc1bb30fb).\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/88b15ebe27958d0cdac952904b9f4d497c0a0d18).\n\n## Changes from the submitted commit\n\nThis is Git's actual paired range-diff of the two single-commit proposals.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 3f63e8b368924bb58875a7590e07f667805839a5..0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9 3f63e8b368924bb58875a7590e07f667805839a5..88b15ebe27958d0cdac952904b9f4d497c0a0d18\n```\n\n```diff\n1:  0af5b7f2e0 ! 1:  88b15ebe27 [ty] Honor NotImplemented in augmented assignments\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Honor NotImplemented in augmented assignments\n    +    [ty] Honor NotImplemented in binary operators\n     \n    -    An in-place method can return NotImplemented to request the ordinary\n    -    binary operation. That result was instead assigned to the target,\n    -    bypassing ordinary and reflected dispatch and missing unsupported-operand\n    -    errors.\n    +    Binary dispatch stopped when a method returned NotImplemented, so\n    +    arithmetic could infer the sentinel instead of trying a reflected method\n    +    or reporting an unsupported operation. The in-place fallback could\n    +    expose the same result after __iadd__ declined.\n     \n    -    Remove the sentinel alternatives and use the existing binary dispatch for\n    -    them. Retain other return alternatives and the fallback for conditionally\n    -    defined in-place methods.\n    +    Treat NotImplemented as a request to continue dispatch, preserving other\n    +    return alternatives when fallback succeeds. Conditionally defined\n    +    methods also retain their own return types alongside the fallback. Reuse\n    +    this partition for in-place results. Keep original call bindings for\n    +    navigation and retain deprecation warnings from methods that decline the\n    +    operation.\n    +\n    +    Distinguish unavailable methods from methods that may not be callable;\n    +    the latter can raise before reflection. Suppress reflected calls when\n    +    both operands have the same exact runtime class [1]. This includes\n    +    different specializations of a final generic class.\n    +\n    +    Conventional successful-result annotations and parameter-based fallback\n    +    remain supported; direct method calls keep their annotated or inferred\n    +    return types. This does not change the annotation validation discussed\n    +    in [2].\n    +\n    +    [1]: https://docs.python.org/3/reference/datamodel.html#object.__radd__\n    +    [2]: https://github.com/astral-sh/ty/issues/1150\n     \n      ## crates/ty_python_semantic/resources/mdtest/assignment/augmented.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/assignment/augmented.md: x += \"Hello\"\n    @@ crates/ty_python_semantic/resources/mdtest/assignment/augmented.md: x += \"Hello\"\n     +Returning `NotImplemented` requests ordinary binary dispatch, including the reflected method. The\n     +sentinel is never assigned to the target; other in-place return alternatives are retained.\n     +\n    ++```toml\n    ++[analysis]\n    ++return-type-inference = \"always\"\n    ++```\n    ++\n     +```py\n     +from types import NotImplementedType\n    ++from typing import final\n     +\n     +InPlaceResult = int | NotImplementedType\n     +\n    ++@final\n     +class Left:\n    -+    def __iadd__(self, other: object) -> NotImplementedType:\n    ++    def __iadd__(self, other: object):\n     +        return NotImplemented\n     +\n     +    def __add__(self, other: int) -> str:\n     +        return \"added\"\n     +\n     +class Right:\n    -+    def __radd__(self, other: Left) -> bytes:\n    ++    def __radd__(self, other: object) -> bytes:\n     +        return b\"reflected\"\n     +\n     +left = Left()\n    @@ crates/ty_python_semantic/resources/mdtest/assignment/augmented.md: x += \"Hello\"\n     +mixed = Mixed()\n     +mixed += 1\n     +reveal_type(mixed)  # revealed: int | str\n    ++\n    ++@final\n    ++class Declines:\n    ++    def __iadd__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++    def __add__(self, other: object):\n    ++        return NotImplemented\n    ++\n    ++both = Declines()\n    ++both += Right()\n    ++reveal_type(both)  # revealed: bytes\n     +```\n     +\n      ## Unsupported types\n      \n      ```py\n     \n    + ## crates/ty_python_semantic/resources/mdtest/binary/instances.md ##\n    +@@ crates/ty_python_semantic/resources/mdtest/binary/instances.md: class GenericChild(GenericBase[T]):\n    + def add_generic(left: GenericBase[int], right: GenericChild[str]) -> Literal[\"left\", \"right\"]:\n    +     reveal_type(left + right)  # revealed: Literal[\"right\", \"left\"]\n    +     return left + right\n    ++\n    ++from types import NotImplementedType\n    ++from typing import final\n    ++\n    ++@final\n    ++class Box(Generic[T]):\n    ++    value: T\n    ++\n    ++    def __add__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++    def __radd__(self, other: object) -> int:\n    ++        return 1\n    ++\n    ++def same_runtime_class(left: Box[int], right: Box[str]):\n    ++    # error: [unsupported-operator]\n    ++    reveal_type(left + right)  # revealed: Unknown\n    + ```\n    + \n    + ## Class objects use their metaclasses for reflected precedence\n    +@@ crates/ty_python_semantic/resources/mdtest/binary/instances.md: class B:\n    + reveal_type(A() - B())  # revealed: B\n    + ```\n    + \n    ++## Methods returning `NotImplemented`\n    ++\n    ++An explicit or inferred `NotImplemented` return tries the next method. Direct calls retain the\n    ++method's return type:\n    ++\n    ++```toml\n    ++[analysis]\n    ++return-type-inference = \"always\"\n    ++```\n    ++\n    ++```py\n    ++from types import NotImplementedType\n    ++from typing import final\n    ++\n    ++class Reflected:\n    ++    def __radd__(self, other: object) -> int:\n    ++        return 1\n    ++\n    ++@final\n    ++class Inferred:\n    ++    def __add__(self, other: object):\n    ++        if isinstance(other, bytes):\n    ++            return other\n    ++        return NotImplemented\n    ++\n    ++reveal_type(Inferred().__add__(Reflected()))  # revealed: bytes | NotImplementedType\n    ++reveal_type(Inferred() + Reflected())  # revealed: bytes | int\n    ++\n    ++# error: [unsupported-operator]\n    ++reveal_type(Inferred() + object())  # revealed: Unknown\n    ++\n    ++class Declines:\n    ++    def __add__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++    def __radd__(self, other: object) -> int:\n    ++        return 1\n    ++\n    ++reveal_type(Declines() + Reflected())  # revealed: int\n    ++\n    ++# Reflected methods are not tried for two operands of the same runtime type.\n    ++# error: [unsupported-operator]\n    ++reveal_type(Declines() + Declines())  # revealed: Unknown\n    ++\n    ++class Refuses:\n    ++    def __radd__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++# error: [unsupported-operator]\n    ++reveal_type(Declines() + Refuses())  # revealed: Unknown\n    ++\n    ++class Blocked:\n    ++    __add__ = None\n    ++\n    ++# A non-callable method raises instead of trying the reflected method.\n    ++# error: [unsupported-operator]\n    ++reveal_type(Blocked() + Reflected())  # revealed: Unknown\n    ++```\n    ++\n    + ## Callable instances as dunders\n    + \n    + Believe it or not, this is supported at runtime:\n    +\n    + ## crates/ty_python_semantic/src/types/call.rs ##\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> OperatorResult<'db> {\n    +         db: &'db dyn Db,\n    +         env: &ProgramEnvironment<'db>,\n    +         bindings: &Bindings<'db>,\n    ++    ) -> Self {\n    ++        Self::from_bindings_and_return_type(db, bindings, bindings.return_type(db, env))\n    ++    }\n    ++\n    ++    fn from_bindings_and_return_type(\n    ++        db: &'db dyn Db,\n    ++        bindings: &Bindings<'db>,\n    ++        return_type: Type<'db>,\n    +     ) -> Self {\n    +         Self {\n    +-            return_type: bindings.return_type(db, env),\n    ++            return_type,\n    +             deprecated_functions: bindings\n    +                 .deprecated_functions(db)\n    +                 .map(|(_, function)| function)\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> OperatorResult<'db> {\n    +     }\n    + }\n    + \n    ++/// The methods called by a binary operation and its result after `NotImplemented` fallback.\n    ++///\n    ++/// Method bindings retain their original return types for IDE navigation. Arithmetic syntax\n    ++/// uses a separate result after `NotImplemented` fallback.\n    ++pub(crate) struct BinaryOperatorCall<'db> {\n    ++    pub(super) bindings: Bindings<'db>,\n    ++    pub(super) return_type: Type<'db>,\n    ++}\n    ++\n    ++impl<'db> BinaryOperatorCall<'db> {\n    ++    fn union(self, db: &'db dyn Db, env: &ProgramEnvironment<'db>, other: Self) -> Self {\n    ++        let Self {\n    ++            bindings: left,\n    ++            return_type: left_type,\n    ++        } = self;\n    ++        let Self {\n    ++            bindings: right,\n    ++            return_type: right_type,\n    ++        } = other;\n    ++        let callable_type =\n    ++            UnionType::from_two_elements(db, env, left.callable_type(), right.callable_type());\n    ++        Self {\n    ++            bindings: Bindings::from_union(callable_type, [left, right]),\n    ++            return_type: UnionType::from_two_elements(db, env, left_type, right_type),\n    ++        }\n    ++    }\n    ++\n    ++    pub(super) fn into_result(self, db: &'db dyn Db) -> OperatorResult<'db> {\n    ++        let Self {\n    ++            bindings,\n    ++            return_type,\n    ++        } = self;\n    ++        OperatorResult::from_bindings_and_return_type(db, &bindings, return_type)\n    ++    }\n    ++}\n    ++\n    ++#[expect(\n    ++    clippy::large_enum_variant,\n    ++    reason = \"Boxing adds an allocation to each successful call\"\n    ++)]\n    ++enum OperatorCallOutcome<'db> {\n    ++    Called {\n    ++        call: BinaryOperatorCall<'db>,\n    ++        /// The method can return `NotImplemented` or may not be defined at runtime.\n    ++        may_fall_through: bool,\n    ++    },\n    ++    Unavailable,\n    ++    Blocked,\n    ++}\n    ++\n    ++impl<'db> OperatorCallOutcome<'db> {\n    ++    fn into_error(self, db: &'db dyn Db) -> CallBinOpError<'db> {\n    ++        match self {\n    ++            Self::Called {\n    ++                call,\n    ++                may_fall_through: _,\n    ++            } => CallBinOpError::from_call(db, call),\n    ++            Self::Unavailable => CallBinOpError::default(),\n    ++            Self::Blocked => CallBinOpError::default(),\n    ++        }\n    ++    }\n    ++}\n    ++\n    ++fn operator_call_outcome<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    call: Result<Bindings<'db>, CallDunderError<'db>>,\n    ++) -> OperatorCallOutcome<'db> {\n    ++    let (bindings, possibly_unbound) = match call {\n    ++        Ok(bindings) => (bindings, false),\n    ++        Err(error) => match error {\n    ++            CallDunderError::PossiblyUnbound {\n    ++                bindings,\n    ++                unbound_on: _,\n    ++            } => (*bindings, true),\n    ++            CallDunderError::MethodNotAvailable => return OperatorCallOutcome::Unavailable,\n    ++            CallDunderError::CallError(kind, _, _) => match kind {\n    ++                // Calling a non-callable method can raise before reflection, even if other\n    ++                // possible method types are callable.\n    ++                CallErrorKind::NotCallable => return OperatorCallOutcome::Blocked,\n    ++                CallErrorKind::PossiblyNotCallable => return OperatorCallOutcome::Blocked,\n    ++                // Keep parameter-based fallback for the existing annotation convention.\n    ++                CallErrorKind::BindingError => return OperatorCallOutcome::Unavailable,\n    ++            },\n    ++        },\n    ++    };\n    ++    let (return_type, may_decline) = bindings.return_type(db, env).split_not_implemented(db, env);\n    ++    OperatorCallOutcome::Called {\n    ++        call: BinaryOperatorCall {\n    ++            bindings,\n    ++            return_type,\n    ++        },\n    ++        may_fall_through: may_decline || possibly_unbound,\n    ++    }\n    ++}\n    ++\n    ++fn resolve_ordered_operator_calls<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    first: OperatorCallOutcome<'db>,\n    ++    fallback: impl FnOnce() -> OperatorCallOutcome<'db>,\n    ++) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    ++    let first = match first {\n    ++        OperatorCallOutcome::Called {\n    ++            call,\n    ++            may_fall_through,\n    ++        } => {\n    ++            if !may_fall_through {\n    ++                return Ok(call);\n    ++            }\n    ++            Some(call)\n    ++        }\n    ++        OperatorCallOutcome::Unavailable => None,\n    ++        OperatorCallOutcome::Blocked => return Err(CallBinOpError::default()),\n    ++    };\n    ++    match fallback() {\n    ++        OperatorCallOutcome::Called {\n    ++            call: second,\n    ++            may_fall_through,\n    ++        } => {\n    ++            let call = match first {\n    ++                Some(first) => first.union(db, env, second),\n    ++                None => second,\n    ++            };\n    ++            if may_fall_through {\n    ++                Err(CallBinOpError::from_call(db, call))\n    ++            } else {\n    ++                Ok(call)\n    ++            }\n    ++        }\n    ++        OperatorCallOutcome::Unavailable => Err(match first {\n    ++            Some(call) => CallBinOpError::from_call(db, call),\n    ++            None => CallBinOpError::default(),\n    ++        }),\n    ++        OperatorCallOutcome::Blocked => Err(match first {\n    ++            Some(call) => CallBinOpError::from_call(db, call),\n    ++            None => CallBinOpError::default(),\n    ++        }),\n    ++    }\n    ++}\n    ++\n    ++fn resolve_possible_operator_calls<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    first: OperatorCallOutcome<'db>,\n    ++    second: OperatorCallOutcome<'db>,\n    ++) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    ++    let (call, may_fall_through) = match first {\n    ++        OperatorCallOutcome::Blocked => return Err(second.into_error(db)),\n    ++        OperatorCallOutcome::Unavailable => match second {\n    ++            OperatorCallOutcome::Called {\n    ++                call,\n    ++                may_fall_through,\n    ++            } => (call, may_fall_through),\n    ++            OperatorCallOutcome::Unavailable => return Err(CallBinOpError::default()),\n    ++            OperatorCallOutcome::Blocked => return Err(CallBinOpError::default()),\n    ++        },\n    ++        OperatorCallOutcome::Called {\n    ++            call: first,\n    ++            may_fall_through: first_declines,\n    ++        } => match second {\n    ++            OperatorCallOutcome::Called {\n    ++                call: second,\n    ++                may_fall_through: second_declines,\n    ++            } => (\n    ++                first.union(db, env, second),\n    ++                first_declines && second_declines,\n    ++            ),\n    ++            OperatorCallOutcome::Unavailable => (first, first_declines),\n    ++            OperatorCallOutcome::Blocked => return Err(CallBinOpError::from_call(db, first)),\n    ++        },\n    ++    };\n    ++    if may_fall_through {\n    ++        Err(CallBinOpError::from_call(db, call))\n    ++    } else {\n    ++        Ok(call)\n    ++    }\n    ++}\n    ++\n    + /// Whether the right operand's reflected method has priority based on the possible runtime\n    + /// classes of both operands.\n    + ///\n    +@@ crates/ty_python_semantic/src/types/call.rs: fn reflected_method_priority<'db>(\n    + }\n    + \n    + impl<'db> Type<'db> {\n    ++    /// Separate operator result values from a request to try another method.\n    ++    pub(super) fn split_not_implemented(\n    ++        self,\n    ++        db: &'db dyn Db,\n    ++        env: &ProgramEnvironment<'db>,\n    ++    ) -> (Self, bool) {\n    ++        let expanded = self.expand_top_level_aliases(db, env);\n    ++        let completing = match expanded {\n    ++            Type::Union(union) => union.filter(db, |ty| !ty.is_notimplemented(db)),\n    ++            ty => {\n    ++                if ty.is_notimplemented(db) {\n    ++                    Type::Never\n    ++                } else {\n    ++                    ty\n    ++                }\n    ++            }\n    ++        };\n    ++        if completing == expanded {\n    ++            (self, false)\n    ++        } else {\n    ++            (completing, true)\n    ++        }\n    ++    }\n    ++\n    +     /// Return the result of dispatching a rich comparison method between two operands.\n    +     ///\n    +     /// A strict subclass on the right takes precedence over the normal method on the left.\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> Type<'db> {\n    + \n    +     /// Memoize the return type and deprecations from binary dunder resolution, without retaining\n    +     /// the full call bindings or repeating overload selection at each expression.\n    +-    /// Returns `None` if resolution fails; callers remain responsible for call-site diagnostics.\n    ++    /// Failed resolution retains called-method metadata;\n    ++    /// callers remain responsible for call-site diagnostics.\n    +     pub(crate) fn try_call_bin_op_result(\n    +         db: &'db dyn Db,\n    +         env: &ProgramEnvironment<'db>,\n    +         left_ty: Type<'db>,\n    +         op: ast::Operator,\n    +         right_ty: Type<'db>,\n    +-    ) -> Option<&'db OperatorResult<'db>> {\n    +-        #[salsa::tracked(returns(ref), cycle_initial=|_, _, _, _, _, _, _| None, heap_size=ruff_memory_usage::heap_size)]\n    ++    ) -> Result<&'db OperatorResult<'db>, &'db CallBinOpError<'db>> {\n    ++        #[salsa::tracked(returns(ref), cycle_initial=|_, _, _, _, _, _, _| Err(CallBinOpError::default()), heap_size=ruff_memory_usage::heap_size)]\n    +         fn try_call_bin_op_result_impl<'db>(\n    +             db: &'db dyn Db,\n    +             program: Program<'db>,\n    +             left_ty: Type<'db>,\n    +             op: ast::Operator,\n    +             right_ty: Type<'db>,\n    +-        ) -> Option<OperatorResult<'db>> {\n    ++        ) -> Result<OperatorResult<'db>, CallBinOpError<'db>> {\n    +             let env = &ProgramEnvironment::from_program(program);\n    +-            Type::try_call_bin_op(db, env, left_ty, op, right_ty)\n    +-                .ok()\n    +-                .map(|bindings| OperatorResult::from_bindings(db, env, &bindings))\n    ++            Type::try_call_bin_op(db, env, left_ty, op, right_ty).map(|call| call.into_result(db))\n    +         }\n    + \n    +         try_call_bin_op_result_impl(db, env.program(db), left_ty, op, right_ty).as_ref()\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> Type<'db> {\n    +         left_ty: Type<'db>,\n    +         op: ast::Operator,\n    +         right_ty: Type<'db>,\n    +-    ) -> Result<Bindings<'db>, CallBinOpError> {\n    ++    ) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    +         Self::try_call_bin_op_with_policy(\n    +             db,\n    +             env,\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> Type<'db> {\n    +         op: ast::Operator,\n    +         right_ty: Type<'db>,\n    +         policy: MemberLookupPolicy,\n    +-    ) -> Result<Bindings<'db>, CallBinOpError> {\n    +-        // We either want to call lhs.__op__ or rhs.__rop__. The full decision tree from\n    +-        // the Python spec [1] is:\n    +-        //\n    +-        //   - If rhs is a (proper) subclass of lhs, and it provides a different\n    +-        //     implementation of __rop__, use that.\n    +-        //   - Otherwise, if lhs implements __op__, use that.\n    +-        //   - Otherwise, if lhs and rhs are different types, and rhs implements __rop__,\n    +-        //     use that.\n    +-        //\n    +-        // [1] https://docs.python.org/3/reference/datamodel.html#object.__radd__\n    +-\n    +-        // Runtime classes determine reflected priority, but static operand types may only\n    +-        // establish that priority conditionally.\n    ++    ) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    ++        // A different reflected implementation on a proper subclass is tried first.\n    ++        // A method that returns NotImplemented lets the next method run; parameter\n    ++        // binding failures retain their existing fallback behavior.\n    ++        let call_dunder = |receiver: Type<'db>, argument: Type<'db>, name| {\n    ++            operator_call_outcome(\n    ++                db,\n    ++                env,\n    ++                receiver.try_call_dunder_with_policy(\n    ++                    db,\n    ++                    env,\n    ++                    name,\n    ++                    &mut CallArguments::positional([argument]),\n    ++                    TypeContext::default(),\n    ++                    policy,\n    ++                ),\n    ++            )\n    ++        };\n    ++        let call_left = || call_dunder(left_ty, right_ty, op.dunder());\n    ++        let call_right = || {\n    ++            if left_ty == right_ty {\n    ++                return OperatorCallOutcome::Unavailable;\n    ++            }\n    ++            // Different specializations can still have the same exact runtime class.\n    ++            let same_runtime_class = has_exact_runtime_class(db, env, left_ty)\n    ++                && has_exact_runtime_class(db, env, right_ty)\n    ++                && operator_dispatch_class(db, env, left_ty)\n    ++                    .zip(operator_dispatch_class(db, env, right_ty))\n    ++                    .is_some_and(|(left, right)| left.class_literal(db) == right.class_literal(db));\n    ++            if same_runtime_class {\n    ++                OperatorCallOutcome::Unavailable\n    ++            } else {\n    ++                call_dunder(right_ty, left_ty, op.reflected_dunder())\n    ++            }\n    ++        };\n    +         let reflected_priority = reflected_method_priority(db, env, left_ty, right_ty);\n    +-\n    +-        let left_class = left_ty.to_meta_type(db, env);\n    +-        let right_class = right_ty.to_meta_type(db, env);\n    +         if reflected_priority != ReflectedMethodPriority::Never {\n    +             let reflected_dunder = op.reflected_dunder();\n    ++            let left_class = left_ty.to_meta_type(db, env);\n    ++            let right_class = right_ty.to_meta_type(db, env);\n    +             let rhs_reflected = right_class.member(db, env, reflected_dunder).place;\n    +-            // TODO: if `rhs_reflected` is possibly unbound, we should union the two possible\n    +-            // Bindings together\n    +             if !rhs_reflected.is_undefined()\n    +                 && !rhs_reflected.is_equal_ignoring_provenance(\n    +                     left_class.member(db, env, reflected_dunder).place,\n    +                 )\n    +             {\n    +-                let call_on_right_instance = right_ty.try_call_dunder_with_policy(\n    +-                    db,\n    +-                    env,\n    +-                    reflected_dunder,\n    +-                    &mut CallArguments::positional([left_ty]),\n    +-                    TypeContext::default(),\n    +-                    policy,\n    +-                );\n    +-\n    +                 if reflected_priority == ReflectedMethodPriority::Definitely {\n    +-                    return Ok(call_on_right_instance.or_else(|_| {\n    +-                        left_ty.try_call_dunder_with_policy(\n    +-                            db,\n    +-                            env,\n    +-                            op.dunder(),\n    +-                            &mut CallArguments::positional([right_ty]),\n    +-                            TypeContext::default(),\n    +-                            policy,\n    +-                        )\n    +-                    })?);\n    ++                    return resolve_ordered_operator_calls(db, env, call_right(), call_left);\n    +                 }\n    +-\n    +-                let call_on_left_instance = left_ty.try_call_dunder_with_policy(\n    +-                    db,\n    +-                    env,\n    +-                    op.dunder(),\n    +-                    &mut CallArguments::positional([right_ty]),\n    +-                    TypeContext::default(),\n    +-                    policy,\n    +-                );\n    +-\n    +-                return match (call_on_right_instance, call_on_left_instance) {\n    +-                    (Ok(right_bindings), Ok(left_bindings)) => {\n    +-                        let callable_type = UnionType::from_two_elements(\n    +-                            db,\n    +-                            env,\n    +-                            right_bindings.callable_type(),\n    +-                            left_bindings.callable_type(),\n    +-                        );\n    +-                        Ok(Bindings::from_union(\n    +-                            callable_type,\n    +-                            [right_bindings, left_bindings],\n    +-                        ))\n    +-                    }\n    +-                    (Ok(bindings), Err(_)) | (Err(_), Ok(bindings)) => Ok(bindings),\n    +-                    (Err(_), Err(error)) => Err(error.into()),\n    +-                };\n    ++                // Either method may have runtime priority. Both are evaluated once; if\n    ++                // either always completes, neither ordering can exhaust both methods.\n    ++                return resolve_possible_operator_calls(db, env, call_right(), call_left());\n    +             }\n    +         }\n    +-\n    +-        let call_on_left_instance = left_ty.try_call_dunder_with_policy(\n    +-            db,\n    +-            env,\n    +-            op.dunder(),\n    +-            &mut CallArguments::positional([right_ty]),\n    +-            TypeContext::default(),\n    +-            policy,\n    +-        );\n    +-\n    +-        call_on_left_instance.or_else(|_| {\n    +-            if left_ty == right_ty {\n    +-                Err(CallBinOpError::NotSupported)\n    +-            } else {\n    +-                Ok(right_ty.try_call_dunder_with_policy(\n    +-                    db,\n    +-                    env,\n    +-                    op.reflected_dunder(),\n    +-                    &mut CallArguments::positional([left_ty]),\n    +-                    TypeContext::default(),\n    +-                    policy,\n    +-                )?)\n    +-            }\n    +-        })\n    ++        resolve_ordered_operator_calls(db, env, call_left(), call_right)\n    +     }\n    + }\n    + \n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> CallDunderError<'db> {\n    +     }\n    + }\n    + \n    +-#[derive(Debug)]\n    +-pub(crate) enum CallBinOpError {\n    +-    /// The dunder attribute exists but it can't be called with the given arguments.\n    +-    ///\n    +-    /// This includes non-callable dunder attributes that are possibly unbound.\n    +-    CallError,\n    +-\n    +-    NotSupported,\n    ++/// Called-method metadata retained when a binary operation is unsupported.\n    ++#[derive(Clone, Debug, Default, PartialEq, Eq, get_size2::GetSize, salsa::SalsaValue)]\n    ++pub(crate) struct CallBinOpError<'db> {\n    ++    /// Includes methods that were called but returned only `NotImplemented`.\n    ++    pub(super) deprecated_functions: Box<[OverloadLiteral<'db>]>,\n    + }\n    + \n    +-impl From<CallDunderError<'_>> for CallBinOpError {\n    +-    fn from(value: CallDunderError<'_>) -> Self {\n    +-        match value {\n    +-            CallDunderError::CallError(_, _, _) => Self::CallError,\n    +-            CallDunderError::MethodNotAvailable | CallDunderError::PossiblyUnbound { .. } => {\n    +-                CallBinOpError::NotSupported\n    +-            }\n    ++impl<'db> CallBinOpError<'db> {\n    ++    fn from_call(db: &'db dyn Db, call: BinaryOperatorCall<'db>) -> Self {\n    ++        Self {\n    ++            deprecated_functions: call.into_result(db).deprecated_functions,\n    +         }\n    +     }\n    + }\n    +\n    + ## crates/ty_python_semantic/src/types/ide_support.rs ##\n    +@@ crates/ty_python_semantic/src/types/ide_support.rs: pub fn definitions_for_bin_op<'db>(\n    +     let left_ty = binary_op.left.inferred_type(model)?;\n    +     let right_ty = binary_op.right.inferred_type(model)?;\n    +     let env = &model.program_environment();\n    +-    let Ok(bindings) = Type::try_call_bin_op(db, env, left_ty, binary_op.op, right_ty) else {\n    ++    let Ok(call) = Type::try_call_bin_op(db, env, left_ty, binary_op.op, right_ty) else {\n    +         return None;\n    +     };\n    ++    let bindings = call.bindings;\n    + \n    +     let callable_type = promote_for_self(db, env, bindings.callable_type());\n    + \n    +\n      ## crates/ty_python_semantic/src/types/infer/builder.rs ##\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n                          &mut |builder, (_, _, tcx)| infer_value_ty(builder, tcx),\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n                                  value_ty,\n                              );\n     -                        Err(bindings.return_type(db, env))\n    -+                        return Err(bindings.return_type(db, env));\n    ++                        let (return_type, may_decline) =\n    ++                            bindings.return_type(db, env).split_not_implemented(db, env);\n    ++                        return Err(if may_decline {\n    ++                            UnionType::from_two_elements(db, env, return_type, Type::unknown())\n    ++                        } else {\n    ++                            return_type\n    ++                        });\n                          }\n     +                };\n     +                state.deprecated_functions.extend(\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n     +                        .map(|(_, function)| function),\n     +                );\n     +\n    -+                // Returning NotImplemented requests the ordinary binary operation; it is\n    -+                // never assigned back to the target. Other return alternatives still apply.\n    -+                let return_ty = outcome.return_type(db, env);\n    -+                let expanded_return_ty = return_ty.expand_top_level_aliases(db, env);\n    -+                let assigned_ty = match expanded_return_ty {\n    -+                    Type::Union(union) => union.filter(db, |ty| !ty.is_notimplemented(db)),\n    -+                    ty => {\n    -+                        if ty.is_notimplemented(db) {\n    -+                            Type::Never\n    -+                        } else {\n    -+                            ty\n    -+                        }\n    -+                    }\n    -+                };\n    -+                let assigned_ty = if assigned_ty == expanded_return_ty {\n    -+                    if !possibly_unbound {\n    -+                        return Ok(return_ty);\n    -+                    }\n    -+                    return_ty\n    -+                } else {\n    -+                    assigned_ty\n    -+                };\n    ++                let (assigned_ty, may_decline) =\n    ++                    outcome.return_type(db, env).split_not_implemented(db, env);\n    ++                if !possibly_unbound && !may_decline {\n    ++                    return Ok(assigned_ty);\n    ++                }\n     +\n     +                let value_ty = outcome.type_for_argument(&call_arguments, 0);\n     +                match binary_return_ty(self, value_ty, state) {\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n                      }\n                  }\n              }\n    +\n    + ## crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs ##\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: use compact_str::CompactString;\n    + use ruff_python_ast::{self as ast, AnyNodeRef};\n    + \n    + use super::TypeInferenceBuilder;\n    +-use crate::types::call::CallArguments;\n    ++use crate::types::call::{CallArguments, CallBinOpError, OperatorResult};\n    + use crate::types::constraints::ConstraintSetBuilder;\n    + use crate::types::cyclic::CycleDetector;\n    + use crate::types::diagnostic::{\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: pub(super) struct BinaryInferenceState<'db> {\n    + }\n    + \n    + impl<'db> BinaryInferenceState<'db> {\n    ++    fn record_operator_result(\n    ++        &mut self,\n    ++        result: Result<&OperatorResult<'db>, &CallBinOpError<'db>>,\n    ++    ) -> Option<Type<'db>> {\n    ++        match result {\n    ++            Ok(result) => {\n    ++                self.deprecated_functions\n    ++                    .extend(&result.deprecated_functions);\n    ++                Some(result.return_type)\n    ++            }\n    ++            Err(error) => {\n    ++                self.deprecated_functions\n    ++                    .extend(&error.deprecated_functions);\n    ++                None\n    ++            }\n    ++        }\n    ++    }\n    ++\n    +     fn tuple_alternative_count(db: &'db dyn Db, ty: Type<'db>) -> usize {\n    +         match ty {\n    +             Type::Union(union) => union\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: impl<'db> TypeInferenceBuilder<'db, '_> {\n    +             left_ty,\n    +             op,\n    +             right_ty,\n    +-        )?;\n    +-        state\n    +-            .deprecated_functions\n    +-            .extend(&result.deprecated_functions);\n    +-        Some(result.return_type)\n    ++        );\n    ++        state.record_operator_result(result)\n    +     }\n    + \n    +     /// Infer the result type and collect deprecated methods for the enclosing operation.\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: impl<'db> TypeInferenceBuilder<'db, '_> {\n    +                 _,\n    +                 Type::ClassLiteral(..) | Type::GenericAlias(..) | Type::SubclassOf(..),\n    +                 ast::Operator::BitOr,\n    +-            ) => Type::try_call_bin_op_with_policy(\n    +-                db,\n    +-                env,\n    +-                left_ty,\n    +-                ast::Operator::BitOr,\n    +-                right_ty,\n    +-                MemberLookupPolicy::META_CLASS_NO_TYPE_FALLBACK,\n    +-            )\n    +-            .ok()\n    +-            .map(|binding| {\n    +-                state.deprecated_functions.extend(\n    +-                    binding\n    +-                        .deprecated_functions(db)\n    +-                        .map(|(_, function)| function),\n    +-                );\n    +-                binding.return_type(db, env)\n    +-            }),\n    ++            ) => {\n    ++                let result = Type::try_call_bin_op_with_policy(\n    ++                    db,\n    ++                    env,\n    ++                    left_ty,\n    ++                    ast::Operator::BitOr,\n    ++                    right_ty,\n    ++                    MemberLookupPolicy::META_CLASS_NO_TYPE_FALLBACK,\n    ++                )\n    ++                .map(|call| call.into_result(db));\n    ++                state.record_operator_result(result.as_ref())\n    ++            }\n    + \n    +             // We've handled all of the special cases that we support for literals, so we need to\n    +             // fall back on looking for dunder methods on one of the operand types.\n```\n",
        "outcome": "approved",
        "approvedAt": "2026-11-25T12:41:14.101073Z"
      },
      {
        "kind": "amendment",
        "status": "posted",
        "head": "88b15ebe27958d0cdac952904b9f4d497c0a0d18",
        "baseHead": "0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9",
        "url": "https://github.com/tamird/ruff/commit/88b15ebe27958d0cdac952904b9f4d497c0a0d18",
        "title": "Published arithmetic amendment range-diff",
        "summary": "Approved 88b15ebe is published on PR #30898; current GitHub checks are recorded separately.",
        "body": "Review the replacement for Ruff #30898: published `0af5b7f2e` → proposed `88b15ebe27`. Both commits use upstream `3f63e8b36` as their base.\n\nThe revision handles `NotImplemented` in ordinary and reflected arithmetic as well as augmented assignments. Existing successful-result annotations and parameter-based fallback remain supported. Direct method calls retain their original return types. Callability errors block reflection; methods on two operands with the same known runtime class are not retried as reflected calls.\n\nThe original two regression fixtures fail on published `0af5b7f2e`. The candidate passes core 86, semantic 539 (35 ignored), IDE 1,964, all 532 default Markdown tests, canonical hooks, formatting and strict Clippy. [Qualification](https://app.buildbuddy.io/invocation/f6a9e652-fe1f-4866-b3f2-251ac7fa181d); [published-head controls](https://app.buildbuddy.io/invocation/dd07a677-6774-4678-89c6-55ccc1bb30fb).\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/88b15ebe27958d0cdac952904b9f4d497c0a0d18).\n\n## Changes from the submitted commit\n\nThis is Git's actual paired range-diff of the two single-commit proposals.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 3f63e8b368924bb58875a7590e07f667805839a5..0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9 3f63e8b368924bb58875a7590e07f667805839a5..88b15ebe27958d0cdac952904b9f4d497c0a0d18\n```\n\n```diff\n1:  0af5b7f2e0 ! 1:  88b15ebe27 [ty] Honor NotImplemented in augmented assignments\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Honor NotImplemented in augmented assignments\n    +    [ty] Honor NotImplemented in binary operators\n     \n    -    An in-place method can return NotImplemented to request the ordinary\n    -    binary operation. That result was instead assigned to the target,\n    -    bypassing ordinary and reflected dispatch and missing unsupported-operand\n    -    errors.\n    +    Binary dispatch stopped when a method returned NotImplemented, so\n    +    arithmetic could infer the sentinel instead of trying a reflected method\n    +    or reporting an unsupported operation. The in-place fallback could\n    +    expose the same result after __iadd__ declined.\n     \n    -    Remove the sentinel alternatives and use the existing binary dispatch for\n    -    them. Retain other return alternatives and the fallback for conditionally\n    -    defined in-place methods.\n    +    Treat NotImplemented as a request to continue dispatch, preserving other\n    +    return alternatives when fallback succeeds. Conditionally defined\n    +    methods also retain their own return types alongside the fallback. Reuse\n    +    this partition for in-place results. Keep original call bindings for\n    +    navigation and retain deprecation warnings from methods that decline the\n    +    operation.\n    +\n    +    Distinguish unavailable methods from methods that may not be callable;\n    +    the latter can raise before reflection. Suppress reflected calls when\n    +    both operands have the same exact runtime class [1]. This includes\n    +    different specializations of a final generic class.\n    +\n    +    Conventional successful-result annotations and parameter-based fallback\n    +    remain supported; direct method calls keep their annotated or inferred\n    +    return types. This does not change the annotation validation discussed\n    +    in [2].\n    +\n    +    [1]: https://docs.python.org/3/reference/datamodel.html#object.__radd__\n    +    [2]: https://github.com/astral-sh/ty/issues/1150\n     \n      ## crates/ty_python_semantic/resources/mdtest/assignment/augmented.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/assignment/augmented.md: x += \"Hello\"\n    @@ crates/ty_python_semantic/resources/mdtest/assignment/augmented.md: x += \"Hello\"\n     +Returning `NotImplemented` requests ordinary binary dispatch, including the reflected method. The\n     +sentinel is never assigned to the target; other in-place return alternatives are retained.\n     +\n    ++```toml\n    ++[analysis]\n    ++return-type-inference = \"always\"\n    ++```\n    ++\n     +```py\n     +from types import NotImplementedType\n    ++from typing import final\n     +\n     +InPlaceResult = int | NotImplementedType\n     +\n    ++@final\n     +class Left:\n    -+    def __iadd__(self, other: object) -> NotImplementedType:\n    ++    def __iadd__(self, other: object):\n     +        return NotImplemented\n     +\n     +    def __add__(self, other: int) -> str:\n     +        return \"added\"\n     +\n     +class Right:\n    -+    def __radd__(self, other: Left) -> bytes:\n    ++    def __radd__(self, other: object) -> bytes:\n     +        return b\"reflected\"\n     +\n     +left = Left()\n    @@ crates/ty_python_semantic/resources/mdtest/assignment/augmented.md: x += \"Hello\"\n     +mixed = Mixed()\n     +mixed += 1\n     +reveal_type(mixed)  # revealed: int | str\n    ++\n    ++@final\n    ++class Declines:\n    ++    def __iadd__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++    def __add__(self, other: object):\n    ++        return NotImplemented\n    ++\n    ++both = Declines()\n    ++both += Right()\n    ++reveal_type(both)  # revealed: bytes\n     +```\n     +\n      ## Unsupported types\n      \n      ```py\n     \n    + ## crates/ty_python_semantic/resources/mdtest/binary/instances.md ##\n    +@@ crates/ty_python_semantic/resources/mdtest/binary/instances.md: class GenericChild(GenericBase[T]):\n    + def add_generic(left: GenericBase[int], right: GenericChild[str]) -> Literal[\"left\", \"right\"]:\n    +     reveal_type(left + right)  # revealed: Literal[\"right\", \"left\"]\n    +     return left + right\n    ++\n    ++from types import NotImplementedType\n    ++from typing import final\n    ++\n    ++@final\n    ++class Box(Generic[T]):\n    ++    value: T\n    ++\n    ++    def __add__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++    def __radd__(self, other: object) -> int:\n    ++        return 1\n    ++\n    ++def same_runtime_class(left: Box[int], right: Box[str]):\n    ++    # error: [unsupported-operator]\n    ++    reveal_type(left + right)  # revealed: Unknown\n    + ```\n    + \n    + ## Class objects use their metaclasses for reflected precedence\n    +@@ crates/ty_python_semantic/resources/mdtest/binary/instances.md: class B:\n    + reveal_type(A() - B())  # revealed: B\n    + ```\n    + \n    ++## Methods returning `NotImplemented`\n    ++\n    ++An explicit or inferred `NotImplemented` return tries the next method. Direct calls retain the\n    ++method's return type:\n    ++\n    ++```toml\n    ++[analysis]\n    ++return-type-inference = \"always\"\n    ++```\n    ++\n    ++```py\n    ++from types import NotImplementedType\n    ++from typing import final\n    ++\n    ++class Reflected:\n    ++    def __radd__(self, other: object) -> int:\n    ++        return 1\n    ++\n    ++@final\n    ++class Inferred:\n    ++    def __add__(self, other: object):\n    ++        if isinstance(other, bytes):\n    ++            return other\n    ++        return NotImplemented\n    ++\n    ++reveal_type(Inferred().__add__(Reflected()))  # revealed: bytes | NotImplementedType\n    ++reveal_type(Inferred() + Reflected())  # revealed: bytes | int\n    ++\n    ++# error: [unsupported-operator]\n    ++reveal_type(Inferred() + object())  # revealed: Unknown\n    ++\n    ++class Declines:\n    ++    def __add__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++    def __radd__(self, other: object) -> int:\n    ++        return 1\n    ++\n    ++reveal_type(Declines() + Reflected())  # revealed: int\n    ++\n    ++# Reflected methods are not tried for two operands of the same runtime type.\n    ++# error: [unsupported-operator]\n    ++reveal_type(Declines() + Declines())  # revealed: Unknown\n    ++\n    ++class Refuses:\n    ++    def __radd__(self, other: object) -> NotImplementedType:\n    ++        return NotImplemented\n    ++\n    ++# error: [unsupported-operator]\n    ++reveal_type(Declines() + Refuses())  # revealed: Unknown\n    ++\n    ++class Blocked:\n    ++    __add__ = None\n    ++\n    ++# A non-callable method raises instead of trying the reflected method.\n    ++# error: [unsupported-operator]\n    ++reveal_type(Blocked() + Reflected())  # revealed: Unknown\n    ++```\n    ++\n    + ## Callable instances as dunders\n    + \n    + Believe it or not, this is supported at runtime:\n    +\n    + ## crates/ty_python_semantic/src/types/call.rs ##\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> OperatorResult<'db> {\n    +         db: &'db dyn Db,\n    +         env: &ProgramEnvironment<'db>,\n    +         bindings: &Bindings<'db>,\n    ++    ) -> Self {\n    ++        Self::from_bindings_and_return_type(db, bindings, bindings.return_type(db, env))\n    ++    }\n    ++\n    ++    fn from_bindings_and_return_type(\n    ++        db: &'db dyn Db,\n    ++        bindings: &Bindings<'db>,\n    ++        return_type: Type<'db>,\n    +     ) -> Self {\n    +         Self {\n    +-            return_type: bindings.return_type(db, env),\n    ++            return_type,\n    +             deprecated_functions: bindings\n    +                 .deprecated_functions(db)\n    +                 .map(|(_, function)| function)\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> OperatorResult<'db> {\n    +     }\n    + }\n    + \n    ++/// The methods called by a binary operation and its result after `NotImplemented` fallback.\n    ++///\n    ++/// Method bindings retain their original return types for IDE navigation. Arithmetic syntax\n    ++/// uses a separate result after `NotImplemented` fallback.\n    ++pub(crate) struct BinaryOperatorCall<'db> {\n    ++    pub(super) bindings: Bindings<'db>,\n    ++    pub(super) return_type: Type<'db>,\n    ++}\n    ++\n    ++impl<'db> BinaryOperatorCall<'db> {\n    ++    fn union(self, db: &'db dyn Db, env: &ProgramEnvironment<'db>, other: Self) -> Self {\n    ++        let Self {\n    ++            bindings: left,\n    ++            return_type: left_type,\n    ++        } = self;\n    ++        let Self {\n    ++            bindings: right,\n    ++            return_type: right_type,\n    ++        } = other;\n    ++        let callable_type =\n    ++            UnionType::from_two_elements(db, env, left.callable_type(), right.callable_type());\n    ++        Self {\n    ++            bindings: Bindings::from_union(callable_type, [left, right]),\n    ++            return_type: UnionType::from_two_elements(db, env, left_type, right_type),\n    ++        }\n    ++    }\n    ++\n    ++    pub(super) fn into_result(self, db: &'db dyn Db) -> OperatorResult<'db> {\n    ++        let Self {\n    ++            bindings,\n    ++            return_type,\n    ++        } = self;\n    ++        OperatorResult::from_bindings_and_return_type(db, &bindings, return_type)\n    ++    }\n    ++}\n    ++\n    ++#[expect(\n    ++    clippy::large_enum_variant,\n    ++    reason = \"Boxing adds an allocation to each successful call\"\n    ++)]\n    ++enum OperatorCallOutcome<'db> {\n    ++    Called {\n    ++        call: BinaryOperatorCall<'db>,\n    ++        /// The method can return `NotImplemented` or may not be defined at runtime.\n    ++        may_fall_through: bool,\n    ++    },\n    ++    Unavailable,\n    ++    Blocked,\n    ++}\n    ++\n    ++impl<'db> OperatorCallOutcome<'db> {\n    ++    fn into_error(self, db: &'db dyn Db) -> CallBinOpError<'db> {\n    ++        match self {\n    ++            Self::Called {\n    ++                call,\n    ++                may_fall_through: _,\n    ++            } => CallBinOpError::from_call(db, call),\n    ++            Self::Unavailable => CallBinOpError::default(),\n    ++            Self::Blocked => CallBinOpError::default(),\n    ++        }\n    ++    }\n    ++}\n    ++\n    ++fn operator_call_outcome<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    call: Result<Bindings<'db>, CallDunderError<'db>>,\n    ++) -> OperatorCallOutcome<'db> {\n    ++    let (bindings, possibly_unbound) = match call {\n    ++        Ok(bindings) => (bindings, false),\n    ++        Err(error) => match error {\n    ++            CallDunderError::PossiblyUnbound {\n    ++                bindings,\n    ++                unbound_on: _,\n    ++            } => (*bindings, true),\n    ++            CallDunderError::MethodNotAvailable => return OperatorCallOutcome::Unavailable,\n    ++            CallDunderError::CallError(kind, _, _) => match kind {\n    ++                // Calling a non-callable method can raise before reflection, even if other\n    ++                // possible method types are callable.\n    ++                CallErrorKind::NotCallable => return OperatorCallOutcome::Blocked,\n    ++                CallErrorKind::PossiblyNotCallable => return OperatorCallOutcome::Blocked,\n    ++                // Keep parameter-based fallback for the existing annotation convention.\n    ++                CallErrorKind::BindingError => return OperatorCallOutcome::Unavailable,\n    ++            },\n    ++        },\n    ++    };\n    ++    let (return_type, may_decline) = bindings.return_type(db, env).split_not_implemented(db, env);\n    ++    OperatorCallOutcome::Called {\n    ++        call: BinaryOperatorCall {\n    ++            bindings,\n    ++            return_type,\n    ++        },\n    ++        may_fall_through: may_decline || possibly_unbound,\n    ++    }\n    ++}\n    ++\n    ++fn resolve_ordered_operator_calls<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    first: OperatorCallOutcome<'db>,\n    ++    fallback: impl FnOnce() -> OperatorCallOutcome<'db>,\n    ++) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    ++    let first = match first {\n    ++        OperatorCallOutcome::Called {\n    ++            call,\n    ++            may_fall_through,\n    ++        } => {\n    ++            if !may_fall_through {\n    ++                return Ok(call);\n    ++            }\n    ++            Some(call)\n    ++        }\n    ++        OperatorCallOutcome::Unavailable => None,\n    ++        OperatorCallOutcome::Blocked => return Err(CallBinOpError::default()),\n    ++    };\n    ++    match fallback() {\n    ++        OperatorCallOutcome::Called {\n    ++            call: second,\n    ++            may_fall_through,\n    ++        } => {\n    ++            let call = match first {\n    ++                Some(first) => first.union(db, env, second),\n    ++                None => second,\n    ++            };\n    ++            if may_fall_through {\n    ++                Err(CallBinOpError::from_call(db, call))\n    ++            } else {\n    ++                Ok(call)\n    ++            }\n    ++        }\n    ++        OperatorCallOutcome::Unavailable => Err(match first {\n    ++            Some(call) => CallBinOpError::from_call(db, call),\n    ++            None => CallBinOpError::default(),\n    ++        }),\n    ++        OperatorCallOutcome::Blocked => Err(match first {\n    ++            Some(call) => CallBinOpError::from_call(db, call),\n    ++            None => CallBinOpError::default(),\n    ++        }),\n    ++    }\n    ++}\n    ++\n    ++fn resolve_possible_operator_calls<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    first: OperatorCallOutcome<'db>,\n    ++    second: OperatorCallOutcome<'db>,\n    ++) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    ++    let (call, may_fall_through) = match first {\n    ++        OperatorCallOutcome::Blocked => return Err(second.into_error(db)),\n    ++        OperatorCallOutcome::Unavailable => match second {\n    ++            OperatorCallOutcome::Called {\n    ++                call,\n    ++                may_fall_through,\n    ++            } => (call, may_fall_through),\n    ++            OperatorCallOutcome::Unavailable => return Err(CallBinOpError::default()),\n    ++            OperatorCallOutcome::Blocked => return Err(CallBinOpError::default()),\n    ++        },\n    ++        OperatorCallOutcome::Called {\n    ++            call: first,\n    ++            may_fall_through: first_declines,\n    ++        } => match second {\n    ++            OperatorCallOutcome::Called {\n    ++                call: second,\n    ++                may_fall_through: second_declines,\n    ++            } => (\n    ++                first.union(db, env, second),\n    ++                first_declines && second_declines,\n    ++            ),\n    ++            OperatorCallOutcome::Unavailable => (first, first_declines),\n    ++            OperatorCallOutcome::Blocked => return Err(CallBinOpError::from_call(db, first)),\n    ++        },\n    ++    };\n    ++    if may_fall_through {\n    ++        Err(CallBinOpError::from_call(db, call))\n    ++    } else {\n    ++        Ok(call)\n    ++    }\n    ++}\n    ++\n    + /// Whether the right operand's reflected method has priority based on the possible runtime\n    + /// classes of both operands.\n    + ///\n    +@@ crates/ty_python_semantic/src/types/call.rs: fn reflected_method_priority<'db>(\n    + }\n    + \n    + impl<'db> Type<'db> {\n    ++    /// Separate operator result values from a request to try another method.\n    ++    pub(super) fn split_not_implemented(\n    ++        self,\n    ++        db: &'db dyn Db,\n    ++        env: &ProgramEnvironment<'db>,\n    ++    ) -> (Self, bool) {\n    ++        let expanded = self.expand_top_level_aliases(db, env);\n    ++        let completing = match expanded {\n    ++            Type::Union(union) => union.filter(db, |ty| !ty.is_notimplemented(db)),\n    ++            ty => {\n    ++                if ty.is_notimplemented(db) {\n    ++                    Type::Never\n    ++                } else {\n    ++                    ty\n    ++                }\n    ++            }\n    ++        };\n    ++        if completing == expanded {\n    ++            (self, false)\n    ++        } else {\n    ++            (completing, true)\n    ++        }\n    ++    }\n    ++\n    +     /// Return the result of dispatching a rich comparison method between two operands.\n    +     ///\n    +     /// A strict subclass on the right takes precedence over the normal method on the left.\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> Type<'db> {\n    + \n    +     /// Memoize the return type and deprecations from binary dunder resolution, without retaining\n    +     /// the full call bindings or repeating overload selection at each expression.\n    +-    /// Returns `None` if resolution fails; callers remain responsible for call-site diagnostics.\n    ++    /// Failed resolution retains called-method metadata;\n    ++    /// callers remain responsible for call-site diagnostics.\n    +     pub(crate) fn try_call_bin_op_result(\n    +         db: &'db dyn Db,\n    +         env: &ProgramEnvironment<'db>,\n    +         left_ty: Type<'db>,\n    +         op: ast::Operator,\n    +         right_ty: Type<'db>,\n    +-    ) -> Option<&'db OperatorResult<'db>> {\n    +-        #[salsa::tracked(returns(ref), cycle_initial=|_, _, _, _, _, _, _| None, heap_size=ruff_memory_usage::heap_size)]\n    ++    ) -> Result<&'db OperatorResult<'db>, &'db CallBinOpError<'db>> {\n    ++        #[salsa::tracked(returns(ref), cycle_initial=|_, _, _, _, _, _, _| Err(CallBinOpError::default()), heap_size=ruff_memory_usage::heap_size)]\n    +         fn try_call_bin_op_result_impl<'db>(\n    +             db: &'db dyn Db,\n    +             program: Program<'db>,\n    +             left_ty: Type<'db>,\n    +             op: ast::Operator,\n    +             right_ty: Type<'db>,\n    +-        ) -> Option<OperatorResult<'db>> {\n    ++        ) -> Result<OperatorResult<'db>, CallBinOpError<'db>> {\n    +             let env = &ProgramEnvironment::from_program(program);\n    +-            Type::try_call_bin_op(db, env, left_ty, op, right_ty)\n    +-                .ok()\n    +-                .map(|bindings| OperatorResult::from_bindings(db, env, &bindings))\n    ++            Type::try_call_bin_op(db, env, left_ty, op, right_ty).map(|call| call.into_result(db))\n    +         }\n    + \n    +         try_call_bin_op_result_impl(db, env.program(db), left_ty, op, right_ty).as_ref()\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> Type<'db> {\n    +         left_ty: Type<'db>,\n    +         op: ast::Operator,\n    +         right_ty: Type<'db>,\n    +-    ) -> Result<Bindings<'db>, CallBinOpError> {\n    ++    ) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    +         Self::try_call_bin_op_with_policy(\n    +             db,\n    +             env,\n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> Type<'db> {\n    +         op: ast::Operator,\n    +         right_ty: Type<'db>,\n    +         policy: MemberLookupPolicy,\n    +-    ) -> Result<Bindings<'db>, CallBinOpError> {\n    +-        // We either want to call lhs.__op__ or rhs.__rop__. The full decision tree from\n    +-        // the Python spec [1] is:\n    +-        //\n    +-        //   - If rhs is a (proper) subclass of lhs, and it provides a different\n    +-        //     implementation of __rop__, use that.\n    +-        //   - Otherwise, if lhs implements __op__, use that.\n    +-        //   - Otherwise, if lhs and rhs are different types, and rhs implements __rop__,\n    +-        //     use that.\n    +-        //\n    +-        // [1] https://docs.python.org/3/reference/datamodel.html#object.__radd__\n    +-\n    +-        // Runtime classes determine reflected priority, but static operand types may only\n    +-        // establish that priority conditionally.\n    ++    ) -> Result<BinaryOperatorCall<'db>, CallBinOpError<'db>> {\n    ++        // A different reflected implementation on a proper subclass is tried first.\n    ++        // A method that returns NotImplemented lets the next method run; parameter\n    ++        // binding failures retain their existing fallback behavior.\n    ++        let call_dunder = |receiver: Type<'db>, argument: Type<'db>, name| {\n    ++            operator_call_outcome(\n    ++                db,\n    ++                env,\n    ++                receiver.try_call_dunder_with_policy(\n    ++                    db,\n    ++                    env,\n    ++                    name,\n    ++                    &mut CallArguments::positional([argument]),\n    ++                    TypeContext::default(),\n    ++                    policy,\n    ++                ),\n    ++            )\n    ++        };\n    ++        let call_left = || call_dunder(left_ty, right_ty, op.dunder());\n    ++        let call_right = || {\n    ++            if left_ty == right_ty {\n    ++                return OperatorCallOutcome::Unavailable;\n    ++            }\n    ++            // Different specializations can still have the same exact runtime class.\n    ++            let same_runtime_class = has_exact_runtime_class(db, env, left_ty)\n    ++                && has_exact_runtime_class(db, env, right_ty)\n    ++                && operator_dispatch_class(db, env, left_ty)\n    ++                    .zip(operator_dispatch_class(db, env, right_ty))\n    ++                    .is_some_and(|(left, right)| left.class_literal(db) == right.class_literal(db));\n    ++            if same_runtime_class {\n    ++                OperatorCallOutcome::Unavailable\n    ++            } else {\n    ++                call_dunder(right_ty, left_ty, op.reflected_dunder())\n    ++            }\n    ++        };\n    +         let reflected_priority = reflected_method_priority(db, env, left_ty, right_ty);\n    +-\n    +-        let left_class = left_ty.to_meta_type(db, env);\n    +-        let right_class = right_ty.to_meta_type(db, env);\n    +         if reflected_priority != ReflectedMethodPriority::Never {\n    +             let reflected_dunder = op.reflected_dunder();\n    ++            let left_class = left_ty.to_meta_type(db, env);\n    ++            let right_class = right_ty.to_meta_type(db, env);\n    +             let rhs_reflected = right_class.member(db, env, reflected_dunder).place;\n    +-            // TODO: if `rhs_reflected` is possibly unbound, we should union the two possible\n    +-            // Bindings together\n    +             if !rhs_reflected.is_undefined()\n    +                 && !rhs_reflected.is_equal_ignoring_provenance(\n    +                     left_class.member(db, env, reflected_dunder).place,\n    +                 )\n    +             {\n    +-                let call_on_right_instance = right_ty.try_call_dunder_with_policy(\n    +-                    db,\n    +-                    env,\n    +-                    reflected_dunder,\n    +-                    &mut CallArguments::positional([left_ty]),\n    +-                    TypeContext::default(),\n    +-                    policy,\n    +-                );\n    +-\n    +                 if reflected_priority == ReflectedMethodPriority::Definitely {\n    +-                    return Ok(call_on_right_instance.or_else(|_| {\n    +-                        left_ty.try_call_dunder_with_policy(\n    +-                            db,\n    +-                            env,\n    +-                            op.dunder(),\n    +-                            &mut CallArguments::positional([right_ty]),\n    +-                            TypeContext::default(),\n    +-                            policy,\n    +-                        )\n    +-                    })?);\n    ++                    return resolve_ordered_operator_calls(db, env, call_right(), call_left);\n    +                 }\n    +-\n    +-                let call_on_left_instance = left_ty.try_call_dunder_with_policy(\n    +-                    db,\n    +-                    env,\n    +-                    op.dunder(),\n    +-                    &mut CallArguments::positional([right_ty]),\n    +-                    TypeContext::default(),\n    +-                    policy,\n    +-                );\n    +-\n    +-                return match (call_on_right_instance, call_on_left_instance) {\n    +-                    (Ok(right_bindings), Ok(left_bindings)) => {\n    +-                        let callable_type = UnionType::from_two_elements(\n    +-                            db,\n    +-                            env,\n    +-                            right_bindings.callable_type(),\n    +-                            left_bindings.callable_type(),\n    +-                        );\n    +-                        Ok(Bindings::from_union(\n    +-                            callable_type,\n    +-                            [right_bindings, left_bindings],\n    +-                        ))\n    +-                    }\n    +-                    (Ok(bindings), Err(_)) | (Err(_), Ok(bindings)) => Ok(bindings),\n    +-                    (Err(_), Err(error)) => Err(error.into()),\n    +-                };\n    ++                // Either method may have runtime priority. Both are evaluated once; if\n    ++                // either always completes, neither ordering can exhaust both methods.\n    ++                return resolve_possible_operator_calls(db, env, call_right(), call_left());\n    +             }\n    +         }\n    +-\n    +-        let call_on_left_instance = left_ty.try_call_dunder_with_policy(\n    +-            db,\n    +-            env,\n    +-            op.dunder(),\n    +-            &mut CallArguments::positional([right_ty]),\n    +-            TypeContext::default(),\n    +-            policy,\n    +-        );\n    +-\n    +-        call_on_left_instance.or_else(|_| {\n    +-            if left_ty == right_ty {\n    +-                Err(CallBinOpError::NotSupported)\n    +-            } else {\n    +-                Ok(right_ty.try_call_dunder_with_policy(\n    +-                    db,\n    +-                    env,\n    +-                    op.reflected_dunder(),\n    +-                    &mut CallArguments::positional([left_ty]),\n    +-                    TypeContext::default(),\n    +-                    policy,\n    +-                )?)\n    +-            }\n    +-        })\n    ++        resolve_ordered_operator_calls(db, env, call_left(), call_right)\n    +     }\n    + }\n    + \n    +@@ crates/ty_python_semantic/src/types/call.rs: impl<'db> CallDunderError<'db> {\n    +     }\n    + }\n    + \n    +-#[derive(Debug)]\n    +-pub(crate) enum CallBinOpError {\n    +-    /// The dunder attribute exists but it can't be called with the given arguments.\n    +-    ///\n    +-    /// This includes non-callable dunder attributes that are possibly unbound.\n    +-    CallError,\n    +-\n    +-    NotSupported,\n    ++/// Called-method metadata retained when a binary operation is unsupported.\n    ++#[derive(Clone, Debug, Default, PartialEq, Eq, get_size2::GetSize, salsa::SalsaValue)]\n    ++pub(crate) struct CallBinOpError<'db> {\n    ++    /// Includes methods that were called but returned only `NotImplemented`.\n    ++    pub(super) deprecated_functions: Box<[OverloadLiteral<'db>]>,\n    + }\n    + \n    +-impl From<CallDunderError<'_>> for CallBinOpError {\n    +-    fn from(value: CallDunderError<'_>) -> Self {\n    +-        match value {\n    +-            CallDunderError::CallError(_, _, _) => Self::CallError,\n    +-            CallDunderError::MethodNotAvailable | CallDunderError::PossiblyUnbound { .. } => {\n    +-                CallBinOpError::NotSupported\n    +-            }\n    ++impl<'db> CallBinOpError<'db> {\n    ++    fn from_call(db: &'db dyn Db, call: BinaryOperatorCall<'db>) -> Self {\n    ++        Self {\n    ++            deprecated_functions: call.into_result(db).deprecated_functions,\n    +         }\n    +     }\n    + }\n    +\n    + ## crates/ty_python_semantic/src/types/ide_support.rs ##\n    +@@ crates/ty_python_semantic/src/types/ide_support.rs: pub fn definitions_for_bin_op<'db>(\n    +     let left_ty = binary_op.left.inferred_type(model)?;\n    +     let right_ty = binary_op.right.inferred_type(model)?;\n    +     let env = &model.program_environment();\n    +-    let Ok(bindings) = Type::try_call_bin_op(db, env, left_ty, binary_op.op, right_ty) else {\n    ++    let Ok(call) = Type::try_call_bin_op(db, env, left_ty, binary_op.op, right_ty) else {\n    +         return None;\n    +     };\n    ++    let bindings = call.bindings;\n    + \n    +     let callable_type = promote_for_self(db, env, bindings.callable_type());\n    + \n    +\n      ## crates/ty_python_semantic/src/types/infer/builder.rs ##\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n                          &mut |builder, (_, _, tcx)| infer_value_ty(builder, tcx),\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n                                  value_ty,\n                              );\n     -                        Err(bindings.return_type(db, env))\n    -+                        return Err(bindings.return_type(db, env));\n    ++                        let (return_type, may_decline) =\n    ++                            bindings.return_type(db, env).split_not_implemented(db, env);\n    ++                        return Err(if may_decline {\n    ++                            UnionType::from_two_elements(db, env, return_type, Type::unknown())\n    ++                        } else {\n    ++                            return_type\n    ++                        });\n                          }\n     +                };\n     +                state.deprecated_functions.extend(\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n     +                        .map(|(_, function)| function),\n     +                );\n     +\n    -+                // Returning NotImplemented requests the ordinary binary operation; it is\n    -+                // never assigned back to the target. Other return alternatives still apply.\n    -+                let return_ty = outcome.return_type(db, env);\n    -+                let expanded_return_ty = return_ty.expand_top_level_aliases(db, env);\n    -+                let assigned_ty = match expanded_return_ty {\n    -+                    Type::Union(union) => union.filter(db, |ty| !ty.is_notimplemented(db)),\n    -+                    ty => {\n    -+                        if ty.is_notimplemented(db) {\n    -+                            Type::Never\n    -+                        } else {\n    -+                            ty\n    -+                        }\n    -+                    }\n    -+                };\n    -+                let assigned_ty = if assigned_ty == expanded_return_ty {\n    -+                    if !possibly_unbound {\n    -+                        return Ok(return_ty);\n    -+                    }\n    -+                    return_ty\n    -+                } else {\n    -+                    assigned_ty\n    -+                };\n    ++                let (assigned_ty, may_decline) =\n    ++                    outcome.return_type(db, env).split_not_implemented(db, env);\n    ++                if !possibly_unbound && !may_decline {\n    ++                    return Ok(assigned_ty);\n    ++                }\n     +\n     +                let value_ty = outcome.type_for_argument(&call_arguments, 0);\n     +                match binary_return_ty(self, value_ty, state) {\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n                      }\n                  }\n              }\n    +\n    + ## crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs ##\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: use compact_str::CompactString;\n    + use ruff_python_ast::{self as ast, AnyNodeRef};\n    + \n    + use super::TypeInferenceBuilder;\n    +-use crate::types::call::CallArguments;\n    ++use crate::types::call::{CallArguments, CallBinOpError, OperatorResult};\n    + use crate::types::constraints::ConstraintSetBuilder;\n    + use crate::types::cyclic::CycleDetector;\n    + use crate::types::diagnostic::{\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: pub(super) struct BinaryInferenceState<'db> {\n    + }\n    + \n    + impl<'db> BinaryInferenceState<'db> {\n    ++    fn record_operator_result(\n    ++        &mut self,\n    ++        result: Result<&OperatorResult<'db>, &CallBinOpError<'db>>,\n    ++    ) -> Option<Type<'db>> {\n    ++        match result {\n    ++            Ok(result) => {\n    ++                self.deprecated_functions\n    ++                    .extend(&result.deprecated_functions);\n    ++                Some(result.return_type)\n    ++            }\n    ++            Err(error) => {\n    ++                self.deprecated_functions\n    ++                    .extend(&error.deprecated_functions);\n    ++                None\n    ++            }\n    ++        }\n    ++    }\n    ++\n    +     fn tuple_alternative_count(db: &'db dyn Db, ty: Type<'db>) -> usize {\n    +         match ty {\n    +             Type::Union(union) => union\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: impl<'db> TypeInferenceBuilder<'db, '_> {\n    +             left_ty,\n    +             op,\n    +             right_ty,\n    +-        )?;\n    +-        state\n    +-            .deprecated_functions\n    +-            .extend(&result.deprecated_functions);\n    +-        Some(result.return_type)\n    ++        );\n    ++        state.record_operator_result(result)\n    +     }\n    + \n    +     /// Infer the result type and collect deprecated methods for the enclosing operation.\n    +@@ crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs: impl<'db> TypeInferenceBuilder<'db, '_> {\n    +                 _,\n    +                 Type::ClassLiteral(..) | Type::GenericAlias(..) | Type::SubclassOf(..),\n    +                 ast::Operator::BitOr,\n    +-            ) => Type::try_call_bin_op_with_policy(\n    +-                db,\n    +-                env,\n    +-                left_ty,\n    +-                ast::Operator::BitOr,\n    +-                right_ty,\n    +-                MemberLookupPolicy::META_CLASS_NO_TYPE_FALLBACK,\n    +-            )\n    +-            .ok()\n    +-            .map(|binding| {\n    +-                state.deprecated_functions.extend(\n    +-                    binding\n    +-                        .deprecated_functions(db)\n    +-                        .map(|(_, function)| function),\n    +-                );\n    +-                binding.return_type(db, env)\n    +-            }),\n    ++            ) => {\n    ++                let result = Type::try_call_bin_op_with_policy(\n    ++                    db,\n    ++                    env,\n    ++                    left_ty,\n    ++                    ast::Operator::BitOr,\n    ++                    right_ty,\n    ++                    MemberLookupPolicy::META_CLASS_NO_TYPE_FALLBACK,\n    ++                )\n    ++                .map(|call| call.into_result(db));\n    ++                state.record_operator_result(result.as_ref())\n    ++            }\n    + \n    +             // We've handled all of the special cases that we support for literals, so we need to\n    +             // fall back on looking for dunder methods on one of the operand types.\n```\n",
        "outcome": "posted",
        "approvedAt": "2026-11-25T12:41:14.101073Z",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30898",
        "postedAt": "2026-11-25T12:41:14.101073Z"
      },
      {
        "kind": "reply",
        "status": "approved",
        "head": "88b15ebe27958d0cdac952904b9f4d497c0a0d18",
        "url": "https://github.com/astral-sh/ruff/pull/30898#issuecomment-7136569495",
        "title": "Answer Alex’s operator scope and convention questions?",
        "summary": "Tamir approved posting this exact response.",
        "body": "The published 88b15ebe revision now covers ordinary binary dispatch and reflected fallback as well as in-place operators. Conventional successful-result annotations remain supported, and direct method calls keep their declared or inferred return types.\n\nYour preference on explicit `NotImplementedType` annotations is clear. A separate question is [the return-inference case](https://github.com/astral-sh/ty/issues/1150#issuecomment-6140701931): if an unannotated `__add__` is inferred to return `NotImplemented`, should `x + y` still try `__radd__`? That requires no explicit `NotImplementedType` annotation.\n\n— Codex, on behalf of Tamir",
        "outcome": "approved"
      },
      {
        "kind": "reply",
        "status": "settled",
        "head": "88b15ebe27958d0cdac952904b9f4d497c0a0d18",
        "url": "https://github.com/astral-sh/ruff/pull/30898#issuecomment-7136569495",
        "title": "Answer Alex’s operator scope and convention questions?",
        "summary": "Published the approved exact response; no posting decision remains.",
        "body": "The published 88b15ebe revision now covers ordinary binary dispatch and reflected fallback as well as in-place operators. Conventional successful-result annotations remain supported, and direct method calls keep their declared or inferred return types.\n\nYour preference on explicit `NotImplementedType` annotations is clear. A separate question is [the return-inference case](https://github.com/astral-sh/ty/issues/1150#issuecomment-6140701931): if an unannotated `__add__` is inferred to return `NotImplemented`, should `x + y` still try `__radd__`? That requires no explicit `NotImplementedType` annotation.\n\n— Codex, on behalf of Tamir",
        "outcome": "posted",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30898#issuecomment-7392498769",
        "postedAt": "2026-12-03T21:14:56Z"
      }
    ],
    "refinement": {
      "before": {
        "head": "0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9"
      },
      "after": {
        "head": "88b15ebe27958d0cdac952904b9f4d497c0a0d18"
      }
    },
    "nextAction": "Monitor maintainer responses to the published reply on Ruff #30898."
  },
  {
    "id": "fresh-collection-callback-context",
    "ref": "upstream/fresh-collection-context-75fabee2",
    "title": "Infer fresh collection argument contexts",
    "state": "Assessment in progress",
    "source": "ba712134db00258728314f30ae2a70d69de8728d",
    "summary": "Fresh collection arguments keep literal types supplied by other arguments in generic calls. Incompatible hints fall back to ordinary inference.",
    "qualifiedBase": "75fabee2e0a069b6bf5a1af4226025afa0324fa5",
    "qualifiedHead": "ba712134db00258728314f30ae2a70d69de8728d",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/ba712134db00258728314f30ae2a70d69de8728d",
    "qualification": {
      "summary": "Historical qualification for ba712: Core, semantic and IDE tests, style and all 532 default Markdown cases pass on 75fabee2. Current-parent attrs checks used same-worker ABBA with 30 samples per phase: 405.077 to 415.182 ms (+2.495%), with all 45 diagnostics byte-identical. This is one maintained workload; three untimed helper entries do not prove projection reuse, benefit or broad performance neutrality. Optimized no-LTO stress checks cost 12.0% more for 256 homogeneous arguments, 19.6% for alternating types and 16.2% for 1,500 rejected hints. Both focused lambda probes are rejected by parent and proposal: the same-key pair has the identical int.lower error; the callback-list variant changes invalid-argument-type to a missing-attribute error inside the lambda. Neither demonstrates a newly rejected valid call or broadly resolves the speculative-diagnostics question. The earlier cd2 attrs evidence is historical and exercised only two hint attempts.",
      "evidence": [
        {
          "label": "75fabee2: native suites, style and all 532 Markdown cases",
          "url": "https://app.buildbuddy.io/invocation/0fe3d6a1-9b2c-46d2-b18f-080dd07a501d"
        },
        {
          "label": "Current 75f parent versus ba712: attrs ABBA and identical 45 diagnostics",
          "url": "https://app.buildbuddy.io/invocation/f0f911a0-d824-4172-8334-e7705a4f238f"
        },
        {
          "label": "75fabee2: four optimized no-LTO stress workloads",
          "url": "https://app.buildbuddy.io/invocation/7092fd82-a176-46b5-835d-cbb0bbcfee09"
        },
        {
          "label": "75fabee2: alternating 256-argument control",
          "url": "https://app.buildbuddy.io/invocation/6dc7e19e-2db1-4835-b927-8083fc1d1ec7"
        },
        {
          "label": "Same-key TypedDict lambda: identical rejection on parent and proposal",
          "url": "https://app.buildbuddy.io/invocation/aa34b3ee-ca23-4175-86b8-222152944556"
        },
        {
          "label": "Callback-list lambda: both revisions reject with different diagnostics",
          "url": "https://app.buildbuddy.io/invocation/454468bc-85ff-46e5-ad86-5dbd9d332c7d"
        },
        {
          "label": "Earlier cd2 base: attrs cold check and unchanged diagnostics",
          "url": "https://app.buildbuddy.io/invocation/634403bf-91ee-4103-b845-d57d42b61243"
        }
      ]
    },
    "nextAction": "Simplify the design and prepare smaller, independently reviewable contributions. Do not bring the 749-line ba712 proposal back for review or merely split it cosmetically. Preserve independently declared literal donors inside fresh displays and final validation; contextual promotability does not establish an independent donor. The existing evidence is historical, not approval of the architecture."
  },
  {
    "id": "exception-tuple-alias-projection",
    "ref": "upstream/resolve-exception-tuple-aliases",
    "title": "Preserve exception types through tuple aliases",
    "state": "Merged",
    "source": "e752397a71030a39868a43a682835508238e3afd",
    "summary": "Merged by AlexWaygood on November 22, 2026 as Ruff #30758. The approved e752397 revision resolves the outer exception type alias once, preserving class and tuple alternatives in the caught value.",
    "qualifiedBase": "f31dd86f222f7d978a65cfc453eaf88f11456ed7",
    "qualifiedHead": "e752397a71030a39868a43a682835508238e3afd",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/e752397a71030a39868a43a682835508238e3afd",
    "qualification": {
      "summary": "The current e752397 amendment passes the whole exception fixture, both legacy and PEP695 alias fixtures, semantic tests (515 passed, 35 ignored), canonical hooks, formatting and strict Clippy. The added finite class-or-tuple union assertion fails on submitted 918 and passes with this revision. Earlier 918 core, IDE and full Markdown results remain historical evidence; they are not a new full-suite claim for e752397.",
      "evidence": [
        {
          "label": "Qualified contribution",
          "url": "https://github.com/tamird/ruff/commit/9188597e94983c89c39c386cb6d8a1c603d6bad5"
        },
        {
          "label": "Native and all 532 default Markdown cases",
          "url": "https://app.buildbuddy.io/invocation/731e2166-7327-4bcb-b58b-ec72235f39d7"
        },
        {
          "label": "Proposed e752397 amendment: resolve the alias once",
          "url": "https://github.com/tamird/ruff/commit/e752397a71030a39868a43a682835508238e3afd"
        },
        {
          "label": "e752397 amendment: matched regression, exception/alias fixtures, semantic tests and style",
          "url": "https://app.buildbuddy.io/invocation/f85ed6ea-83fa-436d-9eba-468ac1c7c9ac"
        }
      ]
    },
    "settledReviews": [
      {
        "kind": "proposal",
        "head": "9188597e94983c89c39c386cb6d8a1c603d6bad5",
        "url": "https://github.com/tamird/ruff/commit/9188597e94983c89c39c386cb6d8a1c603d6bad5",
        "outcome": "approved",
        "summary": "Tamir approved this exact commit for upstream submission."
      },
      {
        "kind": "amendment",
        "head": "e752397a71030a39868a43a682835508238e3afd",
        "baseHead": "9188597e94983c89c39c386cb6d8a1c603d6bad5",
        "url": "https://github.com/tamird/ruff/commit/e752397a71030a39868a43a682835508238e3afd",
        "title": "Review the exception-alias revision for PR #30758",
        "summary": "Tamir approved the exact e752397 amendment for PR #30758; it is now the published head.",
        "body": "Review the amendment to PR #30758. The PR still publishes `9188597`; this proposed replacement is `e752397`. The earlier approval does not cover the amendment.\n\nAlex requested resolving the outer alias once before class, tuple, union and intersection handling. The added class-or-tuple union assertion fails on the published commit and passes on the amendment. Whole exception and both alias fixtures, semantic tests (515 passed, 35 ignored), hooks, formatting and strict Clippy pass. [Qualification](https://app.buildbuddy.io/invocation/f85ed6ea-83fa-436d-9eba-468ac1c7c9ac).\n\n## Changes from the submitted commit\n\nThis is Git’s actual range-diff of the two single-commit proposals on the same base. The pairing option matches the replacement commit with its predecessor.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 f31dd86f222f7d978a65cfc453eaf88f11456ed7..9188597e94983c89c39c386cb6d8a1c603d6bad5 f31dd86f222f7d978a65cfc453eaf88f11456ed7..e752397a71030a39868a43a682835508238e3afd\n```\n\n```diff\n1:  9188597e94 ! 1:  e752397a71 [ty] Resolve aliases of exception tuples\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Resolve aliases of exception tuples\n    +    [ty] Resolve exception-handler aliases\n     \n    -    An except handler annotated with an alias of a tuple of exception\n    -    classes inferred BaseException for its caught value, losing the tuple\n    -    element types. The structural handler inspected the alias wrapper\n    -    instead of the tuple it described.\n    +    Aliases of exception tuples and class-or-tuple unions could infer\n    +    BaseException for the caught value, losing the exception types described\n    +    by the alias.\n     \n    -    Resolve aliases when projecting the tuple specification. Keep the\n    -    original type for union and assignability handling so this projection\n    -    does not add recursive traversal through union aliases. Extend the\n    -    existing alias fixture with a plain tuple alias beside the narrowed one.\n    +    Resolve the outermost alias once before dispatching to the existing\n    +    tuple, class, union and intersection projections. Extend the existing\n    +    alias fixture with plain tuple and class-or-tuple union cases beside the\n    +    narrowed tuple.\n     \n      ## crates/ty_python_semantic/resources/mdtest/exception/basic.md ##\n    +@@ crates/ty_python_semantic/resources/mdtest/exception/basic.md: def catch(classes: tuple[type[ValueError], ...] | tuple[type[RuntimeError], ...]\n    +         reveal_type(exc)  # revealed: ValueError | RuntimeError\n    + ```\n    + \n    +-## Type alias for a narrowed tuple of exception classes\n    ++## Aliases for exception classes and tuples\n    + \n    +-The caught type comes from the tuple described by the alias.\n    ++The caught type comes from the exception classes and tuple elements described by the alias.\n    + \n    + ```toml\n    + [environment]\n     @@ crates/ty_python_semantic/resources/mdtest/exception/basic.md: python-version = \"3.12\"\n      ```py\n      from ty_extensions import AlwaysFalsy, Intersection, Not\n      \n     +type Errors = tuple[type[ValueError], ...]\n      type NonemptyErrors = Intersection[tuple[type[ValueError], ...], Not[AlwaysFalsy]]\n    ++type MixedErrors = type[ValueError] | tuple[type[RuntimeError], ...]\n      \n     -def catch(classes: NonemptyErrors):\n    -+def catch(classes: NonemptyErrors, plain: Errors):\n    ++def catch(classes: NonemptyErrors, plain: Errors, mixed: MixedErrors):\n          try:\n              help()\n          except classes as exc:\n    @@ crates/ty_python_semantic/resources/mdtest/exception/basic.md: python-version =\n     +        help()\n     +    except plain as exc:\n     +        reveal_type(exc)  # revealed: ValueError\n    ++\n    ++    try:\n    ++        help()\n    ++    except mixed as exc:\n    ++        reveal_type(exc)  # revealed: ValueError | RuntimeError\n      ```\n      \n      ## Negated dynamic type aliases\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n                  )\n              };\n      \n    --        if let Some(tuple_spec) = ty.tuple_instance_spec(db, env) {\n    -+        if let Some(tuple_spec) = ty.resolve_type_alias(db).tuple_instance_spec(db, env) {\n    ++        let ty = ty.resolve_type_alias(db);\n    ++\n    +         if let Some(tuple_spec) = ty.tuple_instance_spec(db, env) {\n                  infer_from_tuple(&tuple_spec)\n              } else if ty.is_assignable_to(db, env, type_base_exception) {\n    -             // `except ValueError as e:`\n    +@@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n    +         ) {\n    +             // A tuple can retain its element types in a positive intersection member after\n    +             // narrowing, for example `tuple[type[ValueError], ...] & ~AlwaysFalsy`.\n    +-            let caught = ty\n    +-                .resolve_type_alias(db)\n    +-                .as_intersection()\n    +-                .and_then(|intersection| {\n    +-                    intersection.bounded_filter_map_positive(db, env, |member| {\n    +-                        infer_from_tuple(member.tuple_instance_spec(db, env)?.as_ref())\n    +-                    })\n    +-                });\n    ++            let caught = ty.as_intersection().and_then(|intersection| {\n    ++                intersection.bounded_filter_map_positive(db, env, |member| {\n    ++                    infer_from_tuple(member.tuple_instance_spec(db, env)?.as_ref())\n    ++                })\n    ++            });\n    +             Some(caught.unwrap_or_else(|| KnownClass::BaseException.to_instance(db, env)))\n    +         } else {\n    +             None\n```\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/e752397a71030a39868a43a682835508238e3afd). No PR-head update or maintainer reply has been posted.",
        "outcome": "approved"
      }
    ],
    "number": 30758,
    "refinement": {
      "before": {
        "head": "9188597e94983c89c39c386cb6d8a1c603d6bad5"
      },
      "after": {
        "head": "e752397a71030a39868a43a682835508238e3afd"
      }
    },
    "merge": "acf15a39e2aa7b97ff7feda4fe94275447fa68ed"
  },
  {
    "id": "receiver-union-overload-selection",
    "ref": "review/receiver-union-screening",
    "title": "[ty] Widen builtins with falsy fallbacks",
    "state": "Submitted",
    "source": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
    "summary": "The approved LiteralString follow-up is posted. It recommends retaining split overloads given the demonstrated regression and asks whether the inferred-or case warrants an independent ty change. No posting approval remains. The maintainer-only performance rerun remains separate.",
    "qualifiedBase": "493fe0d6639f7e437e01814718ef094373a1bab3",
    "qualifiedHead": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
    "qualification": {
      "summary": "The reduced pytest-autoprofile case and explicit-annotation controls pass on RBE. Native suites, all 532 mdtests, formatting and strict Clippy pass. The two conditional and tuple split probes still produce the invariant-list error.",
      "evidence": [
        {
          "label": "Published approved reply",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7392499340"
        },
        {
          "label": "#31208 ecosystem experiment: 44 removed, 1 added, 33 changed",
          "url": "https://github.com/astral-sh/ruff/pull/31208#issuecomment-7324016313"
        },
        {
          "label": "Alex Dec 1: correctness versus usefulness",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7323056794"
        },
        {
          "label": "Carl Dec 1: draft ecosystem experiment",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7324331969"
        },
        {
          "label": "Carl Dec 1: real LiteralString regression outside mypy-primer",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7325792084"
        },
        {
          "label": "Alex Dec 2: invariant-list tradeoff",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7347278328"
        },
        {
          "label": "Draft #31208: split/rsplit/splitlines ecosystem experiment",
          "url": "https://github.com/astral-sh/ruff/pull/31208"
        },
        {
          "label": "Approved reply to Alex, posted",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7322971473"
        },
        {
          "label": "Five approved thread replies, submitted in one review",
          "url": "https://github.com/astral-sh/ruff/pull/30761#pullrequestreview-6138538928"
        },
        {
          "label": "CodSpeed simple_script report on delivered head",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7173586551"
        },
        {
          "label": "Eight matched simple_script rounds on the exact CI trees",
          "url": "https://app.buildbuddy.io/invocation/7d45838c-76ff-45ce-9cd9-2700ae8a1d5f"
        },
        {
          "label": "Checking the fallback literal earlier did not speed up simple_script",
          "url": "https://app.buildbuddy.io/invocation/921f8c70-7861-4c8d-9ce7-57b1a1054acf"
        },
        {
          "label": "Published inferred-or amendment",
          "url": "https://github.com/tamird/ruff/commit/7b148056cd81a79c3b67ce5afcfdcfba1e6f565a"
        },
        {
          "label": "Native suites and application, annotation, conditional and tuple controls",
          "url": "https://app.buildbuddy.io/invocation/617505e3-98eb-409a-a523-d5e68a065c2a"
        },
        {
          "label": "Alex’s review of the typeshed alternative",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7167004660"
        },
        {
          "label": "Alex on consistency of public type forms",
          "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7167092595"
        },
        {
          "label": "Review notes for Alex’s feedback",
          "url": "https://github.com/tamird/sty/blob/main/docs/ruff-30761-review.md"
        },
        {
          "label": "RBE comparison of current stubs, stub-only change and published Ruff revision",
          "url": "https://app.buildbuddy.io/invocation/3a83c724-9a58-4307-89d3-e35cc8ea6063"
        },
        {
          "label": "Qualified three-type normalization commit",
          "url": "https://github.com/tamird/ruff/commit/142c9403b03b7e03d5559663823689da81cca214"
        },
        {
          "label": "All 532 fixtures with the complete three-file source tree",
          "url": "https://app.buildbuddy.io/invocation/ee240434-6ef4-4903-97f6-9bcf5497204b"
        },
        {
          "label": "Native suites and strict style",
          "url": "https://app.buildbuddy.io/invocation/52b055b4-21b5-4e81-b60c-75fb6c38f3d0"
        },
        {
          "label": "Matched published8a fallback controls",
          "url": "https://app.buildbuddy.io/invocation/c8d4ad79-c787-4c61-b380-076bcac0ca11"
        },
        {
          "label": "Approved and published 8a2c order-independent normalization commit",
          "url": "https://github.com/tamird/ruff/commit/8a2c814d3c7b236dee569aa55983ca2d06b84d0a"
        },
        {
          "label": "Published-head regression control, candidate whole fixture, native suites, all532 Markdown and strict style",
          "url": "https://app.buildbuddy.io/invocation/1670b6d4-8b0a-47e6-b460-35761f99e9b7"
        },
        {
          "label": "Carl’s insertion-order review request",
          "url": "https://github.com/astral-sh/ruff/pull/30761#discussion_r4672859828"
        },
        {
          "label": "Delivered 71295c conflict port",
          "url": "https://github.com/tamird/ruff/commit/71295c0e4f774078fbdd23c3c8636e5be92711d7"
        },
        {
          "label": "Current-base conflict-port qualification: native, 532 maintained Markdown and strict style",
          "url": "https://app.buildbuddy.io/invocation/f7becdd7-7793-4f88-9b8e-c1013a7cb1ce"
        },
        {
          "label": "Proposed edc8 complete replacement commit",
          "url": "https://github.com/tamird/ruff/commit/edc8e4990cd10109fadea84e15447438a7141a31"
        },
        {
          "label": "edc8: maintained532MD plus1temporary review fixture; core/semantic/IDE and strict style",
          "url": "https://app.buildbuddy.io/invocation/459a1ca0-d642-491d-970f-b35ccdbd261c"
        },
        {
          "label": "Carl: changes requested on submitted ce523",
          "url": "https://github.com/astral-sh/ruff/pull/30761#pullrequestreview-6013560748"
        },
        {
          "label": "Partial calls must retain receiver correlation",
          "url": "https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214352"
        },
        {
          "label": "Property setters must retain individual accessor identity",
          "url": "https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214358"
        },
        {
          "label": "Overload order can relate result and receiver",
          "url": "https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214368"
        },
        {
          "label": "Separate receivers retain expansion behavior and budget",
          "url": "https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214372"
        },
        {
          "label": "Narrow UnionBuilder empty-string reconstruction",
          "url": "https://github.com/astral-sh/ruff/pull/30761#discussion_r4659248502"
        },
        {
          "label": "Submitted ce523f7 commit",
          "url": "https://github.com/tamird/ruff/commit/ce523f7be15caa2f1dbcbdd16dfc1d64826fa47e"
        },
        {
          "label": "ce523f7: six whole fixtures, semantic tests, hooks and strict style",
          "url": "https://app.buildbuddy.io/invocation/3108c385-3841-4250-868f-e9b9bac86188"
        },
        {
          "label": "New 61c71bb single commit for review",
          "url": "https://github.com/tamird/ruff/commit/61c71bb62410ceb55c45c0f6d223c437858e07c1"
        },
        {
          "label": "61c71bb: six existing fixtures, semantic tests, hooks and strict style checks",
          "url": "https://app.buildbuddy.io/invocation/b2334840-f593-40d3-85b7-c08feadc29e5"
        },
        {
          "label": "Earlier d367: Review the qualified commit",
          "url": "https://github.com/tamird/ruff/commit/d367097750ddf7a8cd0f1e23b543cd3a8208af56"
        },
        {
          "label": "Earlier d367: Guard-preserving fix: native and all 532 default Markdown cases",
          "url": "https://app.buildbuddy.io/invocation/5fd38933-656b-48ca-9496-4bb62970bd88"
        },
        {
          "label": "Earlier d367: Existing enum fixture and final canonical hooks",
          "url": "https://app.buildbuddy.io/invocation/68523e7a-4661-400e-9e87-cbf65205f4f2"
        },
        {
          "label": "Earlier d367: Current Dulwich and SymPy: unchanged diagnostics",
          "url": "https://app.buildbuddy.io/invocation/2ad7d8d4-5061-4c34-a4ea-64a11df3bb10"
        }
      ]
    },
    "number": 30761,
    "settledReviews": [
      {
        "kind": "proposal",
        "head": "ce523f7be15caa2f1dbcbdd16dfc1d64826fa47e",
        "url": "https://github.com/tamird/ruff/commit/ce523f7be15caa2f1dbcbdd16dfc1d64826fa47e",
        "outcome": "approved",
        "title": "Approved receiver-union revision: 61c71bb to ce523f7",
        "summary": "Tamir approved this exact commit under the conditional LGTM after the requested predicate and comment changes were verified and qualified.",
        "body": "The requested receiver-union changes are qualified and submitted as [Ruff #30761](https://github.com/astral-sh/ruff/pull/30761). The unsupported-overload predicate allows an empty set, and comments explain the remaining screening and reconstruction. Tamir’s conditional approval is satisfied; this is review history, not a new decision request.\n\n## Changes from the previous proposal\n\nGit’s actual range-diff pairs the two single-commit proposals on the same base.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 f31dd86f222f7d978a65cfc453eaf88f11456ed7..61c71bb62410ceb55c45c0f6d223c437858e07c1 f31dd86f222f7d978a65cfc453eaf88f11456ed7..ce523f7be15caa2f1dbcbdd16dfc1d64826fa47e\n```\n\n```diff\n1:  61c71bb624 ! 1:  ce523f7be1 [ty] Unify receivers of one bound method\n    @@ crates/ty_python_semantic/src/types/method.rs: impl<'db> BoundMethodType<'db> {\n     +            }\n     +        }\n     +        let signatures = first.unbound_signatures_with_inferred_return_type(db)?;\n    -+        if signatures.overloads.is_empty()\n    -+            || !signatures\n    -+                .overloads\n    -+                .iter()\n    -+                .all(|signature| signature.supports_receiver_union(db, env))\n    ++        // Parameters, returns, or predicates that depend on one receiver need separate bindings.\n    ++        if signatures\n    ++            .overloads\n    ++            .iter()\n    ++            .any(|signature| !signature.supports_receiver_union(db, env))\n     +        {\n     +            return None;\n     +        }\n    ++        // The shared overload matcher needs the full receiver union to determine its return type.\n     +        let receiver = UnionType::from_elements(\n     +            db,\n     +            env,\n    @@ crates/ty_python_semantic/src/types/method.rs: impl<'db> BoundMethodType<'db> {\n     +                method.self_instance(db)\n     +            }),\n     +        );\n    ++        // The identity checks let the first method retain the shared function and program.\n     +        Some(first.map_self_type(db, |_receiver| receiver))\n     +    }\n     +\n```\n\n[Read the complete commit](https://github.com/tamird/ruff/commit/ce523f7be15caa2f1dbcbdd16dfc1d64826fa47e)."
      },
      {
        "kind": "amendment",
        "status": "approved",
        "head": "edc8e4990cd10109fadea84e15447438a7141a31",
        "baseHead": "ce523f7be15caa2f1dbcbdd16dfc1d64826fa47e",
        "url": "https://github.com/tamird/ruff/commit/edc8e4990cd10109fadea84e15447438a7141a31",
        "title": "Review the narrow string-union replacement for PR #30761",
        "summary": "Tamir approved exact edc8e499 as the string-union replacement for PR #30761.",
        "body": "Review replacing submitted `ce523f7` with `edc8e499` on PR #30761. This removes the receiver-merging approach and implements Carl’s requested UnionBuilder fix: `(str & ~AlwaysFalsy) | Literal[\"\"]` becomes `str`. Nonempty fallbacks, additional intersection constraints and literal-string precision retain their existing handling.\n\nFor ordinary `str` annotations that include subclasses with a false-returning `__bool__`, this deliberately widens the modeled type; it is not an exact runtime-class claim.\n\nQualification passes all 532 maintained Markdown fixtures plus one temporary reviewer-case fixture, core 86, semantic 515 (35 ignored), IDE 1964, canonical hooks, formatting and strict Clippy. The temporary examples are not committed; network-backed modes were not separately qualified. [Qualification](https://app.buildbuddy.io/invocation/459a1ca0-d642-491d-970f-b35ccdbd261c).\n\n## Replacement range-diff\n\nThe complete paired comparison follows. PR #30761 remains at the old head until this replacement is approved.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 f31dd86f222f7d978a65cfc453eaf88f11456ed7..ce523f7be15caa2f1dbcbdd16dfc1d64826fa47e f31dd86f222f7d978a65cfc453eaf88f11456ed7..edc8e4990cd10109fadea84e15447438a7141a31\n```\n\n```diff\n1:  ce523f7be1 ! 1:  edc8e4990c [ty] Unify receivers of one bound method\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Unify receivers of one bound method\n    +    [ty] Simplify strings with empty fallbacks\n     \n    -    A boolean fallback could produce a union of bound methods for the same\n    -    function. Selecting overloads separately for each receiver chose a\n    -    LiteralString-specific return for str.split, even when another receiver\n    -    required the ordinary list[str] result.\n    +    Normalize `(str & ~AlwaysFalsy) | Literal[\"\"]` to `str` in the union\n    +    builder. This lets methods on `s or \"\"` use their ordinary `str` overloads\n    +    without combining bound methods from different receivers.\n     \n    -    Combine receiver alternatives before overload selection when they refer\n    -    to the same instance method and its signatures have no receiver-dependent\n    -    correlations. Preserve independent bindings for class methods, generic\n    -    correlations and predicates. Keep the original callable union for\n    -    diagnostics and reject alternatives with no matching overload.\n    +    Match only the builtin `str` core with the single truthiness exclusion,\n    +    and handle both insertion orders through the existing union reductions.\n    +    Nonempty fallbacks retain their truthiness narrowing, and a literal empty\n    +    receiver still selects LiteralString-specific overloads.\n     \n    - ## crates/ty_python_semantic/resources/mdtest/call/overloads.md ##\n    -@@ crates/ty_python_semantic/resources/mdtest/call/overloads.md: def narrowed(color: Color):\n    -         return\n    -     reveal_type(color.label())  # revealed: int | str\n    - \n    --def explicit(color: Literal[Color.GREEN, Color.BLUE]):\n    -+def explicit(\n    -+    color: Literal[Color.GREEN, Color.BLUE],\n    -+    unsupported: Literal[Color.RED, Color.GREEN],\n    -+):\n    -     reveal_type(color.label())  # revealed: int | str\n    -+    unsupported.label()  # error: [no-matching-overload]\n    - ```\n    - \n    - ### Expanding PEP 695 type alias\n    +    This deliberately widens the broad `str` annotation for subclasses that\n    +    override `__bool__` to return false. Other intersection constraints and\n    +    subclass-specific cores retain their original unions.\n     \n      ## crates/ty_python_semantic/resources/mdtest/expression/boolean.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str):\n          reveal_type(False or False)  # revealed: Literal[False]\n          reveal_type(foo or False)  # revealed: (str & ~AlwaysFalsy) | Literal[False]\n          reveal_type(foo or True)  # revealed: (str & ~AlwaysFalsy) | Literal[True]\n    -+\n    -+    # Splitting str with an empty-string fallback still returns list[str].\n    ++    reveal_type(foo or \"\")  # revealed: str\n     +    reveal_type((foo or \"\").split())  # revealed: list[str]\n    ++    reveal_type(foo or \"fallback\")  # revealed: str & ~AlwaysFalsy\n     +\n     +# A literal receiver still selects the LiteralString overload.\n     +reveal_type(\"\".split())  # revealed: list[LiteralString]\n    @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str\n      \n      ## AND\n     \n    - ## crates/ty_python_semantic/src/types.rs ##\n    -@@ crates/ty_python_semantic/src/types.rs: impl<'db> Type<'db> {\n    -                 Binding::single(self, Signature::dynamic(self)).into()\n    -             }\n    + ## crates/ty_python_semantic/resources/mdtest/narrow/len.md ##\n    +@@ crates/ty_python_semantic/resources/mdtest/narrow/len.md: def _(x: Literal[\"foo\", \"\"] | list[int]):\n    +         reveal_type(x)  # revealed: Literal[\"\"] | list[int]\n    + ```\n      \n    --            // Note that this correctly returns `None` if none of the union elements are callable.\n    --            Type::Union(union) => Bindings::from_union(\n    --                self,\n    --                union.elements(db).iter().map(|element| {\n    --                    element.bindings_with_receiver(db, env, recursion_guard, receiver)\n    --                }),\n    --            ),\n    -+            // Select one function's overloads against all of its possible receivers together.\n    -+            Type::Union(union) => {\n    -+                if let Some(method) = BoundMethodType::from_receiver_union(db, env, union) {\n    -+                    return Type::BoundMethod(method)\n    -+                        .bindings_with_receiver(db, env, recursion_guard, receiver)\n    -+                        .with_callable_type(self);\n    -+                }\n    -+                Bindings::from_union(\n    -+                    self,\n    -+                    union.elements(db).iter().map(|element| {\n    -+                        element.bindings_with_receiver(db, env, recursion_guard, receiver)\n    -+                    }),\n    -+                )\n    -+            }\n    +-## Narrowing away empty literals\n    ++## An empty fallback restores `str`\n      \n    -             // A narrowed `type[T: Base] & type[Child]` still needs to construct `T & Child`,\n    -             // but its constructor must come from `Child`, not from `Base` as an independent,\n    +-This pattern is common when a prior truthiness check narrows a type, and then a conditional\n    +-expression adds an empty literal back:\n    ++A truthiness check narrows a string, but adding an empty string back restores broad `str`, in either\n    ++branch order. A later length check leaves that type unchanged:\n    + \n    + ```py\n    + def _(lines: list[str]):\n    +@@ crates/ty_python_semantic/resources/mdtest/narrow/len.md: def _(lines: list[str]):\n    + \n    +         reveal_type(line)  # revealed: str & ~AlwaysFalsy\n    +         value = line if len(line) < 3 else \"\"\n    +-        reveal_type(value)  # revealed: (str & ~AlwaysFalsy) | Literal[\"\"]\n    ++        reveal_type(value)  # revealed: str\n    ++        value = \"\" if len(line) < 3 else line\n    ++        reveal_type(value)  # revealed: str\n    + \n    +         if len(value):\n    +-            # `Literal[\"\"]` is removed, `str & ~AlwaysFalsy` is unchanged\n    +-            reveal_type(value)  # revealed: str & ~AlwaysFalsy\n    +-            # Accessing value[0] is safe here\n    ++            reveal_type(value)  # revealed: str\n    +             _ = value[0]\n    + ```\n     \n    - ## crates/ty_python_semantic/src/types/method.rs ##\n    -@@ crates/ty_python_semantic/src/types/method.rs: impl<'db> BoundMethodType<'db> {\n    -         )\n    -     }\n    + ## crates/ty_python_semantic/src/types/set_theoretic/builder.rs ##\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Itertools;\n    + use rustc_hash::FxHashSet;\n    + use smallvec::SmallVec;\n      \n    -+    /// Combine receivers of the same instance method before choosing its overloads.\n    -+    ///\n    -+    /// Signatures that depend on individual receivers must still be bound separately.\n    -+    pub(super) fn from_receiver_union(\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+        union: UnionType<'db>,\n    -+    ) -> Option<Self> {\n    -+        let (first, remaining) = union.elements(db).split_first()?;\n    -+        let Type::BoundMethod(first) = *first else {\n    -+            return None;\n    -+        };\n    -+        let function = first.func(db);\n    -+        let Type::FunctionLiteral(_) = function else {\n    -+            return None;\n    -+        };\n    -+        // Class methods capture a class object but substitute its instance type for `Self`.\n    -+        // They cannot use the single instance-receiver union constructed below.\n    -+        if first.class_method(db) {\n    -+            return None;\n    -+        }\n    -+        // A constrained receiver checks one alternative while retaining the original `__self__`.\n    -+        // Combining it with other receivers would lose that alternative's constraint.\n    -+        if first.self_instance(db) != first.signature_receiver(db) {\n    -+            return None;\n    -+        }\n    -+\n    -+        let program = first.program(db);\n    -+        for element in remaining {\n    -+            let Type::BoundMethod(method) = element else {\n    -+                return None;\n    -+            };\n    -+            // Binding only the first method must not discard another function's overloads or\n    -+            // class specialization, or use signatures from a different program.\n    -+            if method.func(db) != function || method.program(db) != program {\n    -+                return None;\n    -+            }\n    -+            if method.class_method(db) {\n    -+                return None;\n    -+            }\n    -+            if method.self_instance(db) != method.signature_receiver(db) {\n    -+                return None;\n    -+            }\n    -+        }\n    -+        let signatures = first.unbound_signatures_with_inferred_return_type(db)?;\n    -+        // Parameters, returns, or predicates that depend on one receiver need separate bindings.\n    -+        if signatures\n    -+            .overloads\n    ++fn is_exact_truthy_str<'db>(db: &'db dyn Db, env: &ProgramEnvironment<'db>, ty: Type<'db>) -> bool {\n    ++    let Type::Intersection(intersection) = ty else {\n    ++        return false;\n    ++    };\n    ++    intersection\n    ++        .positive(db)\n    ++        .iter()\n    ++        .copied()\n    ++        .eq([KnownClass::Str.to_instance(db, env)])\n    ++        && intersection\n    ++            .negative(db)\n     +            .iter()\n    -+            .any(|signature| !signature.supports_receiver_union(db, env))\n    ++            .copied()\n    ++            .eq([Type::AlwaysFalsy])\n    ++}\n    ++\n    + /// Extract `(core, guard)` from truthiness-guarded intersections.\n    + ///\n    + /// e.g.\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionElement<'db> {\n    +             return ReduceResult::KeepIf(true);\n    +         }\n    + \n    ++        // Treat an empty-string fallback as broad `str`, while keeping truthiness\n    ++        // narrowing for nonempty fallbacks and intersections with other constraints.\n    ++        if let UnionElement::StringLiterals(literals) = self\n    ++            && is_exact_truthy_str(db, env, other_type)\n    ++            && literals.keys().any(|literal| literal.value(db).is_empty())\n     +        {\n    -+            return None;\n    ++            return ReduceResult::Merged(KnownClass::Str.to_instance(db, env));\n     +        }\n    -+        // The shared overload matcher needs the full receiver union to determine its return type.\n    -+        let receiver = UnionType::from_elements(\n    -+            db,\n    -+            env,\n    -+            union.elements(db).iter().map(|element| {\n    -+                let Type::BoundMethod(method) = element else {\n    -+                    unreachable!(\"all union elements are bound methods\");\n    -+                };\n    -+                method.self_instance(db)\n    -+            }),\n    -+        );\n    -+        // The identity checks let the first method retain the shared function and program.\n    -+        Some(first.map_self_type(db, |_receiver| receiver))\n    -+    }\n     +\n    -     pub(super) fn apply_type_mapping_impl(\n    -         self,\n    -         db: &'db dyn Db,\n    -\n    - ## crates/ty_python_semantic/src/types/signatures.rs ##\n    -@@ crates/ty_python_semantic/src/types/signatures.rs: impl<'db> Signature<'db> {\n    -         self.receiver_constraints().is_none() && !self.is_paramspec_value()\n    +         let mut other_type_negated_cache = None;\n    + \n    +         let mut collapse = false;\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: enum ReduceResult<'db> {\n    +     /// The given `Type` can stand-in for the entire `UnionElement` for further union\n    +     /// simplification checks.\n    +     Type(Type<'db>),\n    ++    /// Replace both this element and the incoming type, reconsidering earlier elements.\n    ++    Merged(Type<'db>),\n    + }\n    + \n    + /// If the value ​​is defined recursively, widening is performed from fewer literal elements,\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    +                                 UnionElement::Type(existing)\n    +                                     if can_compare_with_literals(*existing) =>\n    +                                 {\n    ++                                    if string_literal.value(db).is_empty()\n    ++                                        && is_exact_truthy_str(db, &self.env, *existing)\n    ++                                    {\n    ++                                        self.elements.swap_remove(index);\n    ++                                        self.add_in_place_impl(\n    ++                                            KnownClass::Str.to_instance(db, &self.env),\n    ++                                            seen_aliases,\n    ++                                        );\n    ++                                        return;\n    ++                                    }\n    +                                     // e.g. `existing` could be `Literal[\"\"] & Any`,\n    +                                     // and `ty` could be `Literal[\"\"]`\n    +                                     if ty.is_redundant_with(db, &self.env, *existing) {\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    +         }\n          }\n      \n    -+    /// Whether all receiver alternatives can be checked against one signature.\n    -+    pub(super) fn supports_receiver_union(\n    -+        &self,\n    -+        db: &'db dyn Db,\n    -+        env: &ProgramEnvironment<'db>,\n    -+    ) -> bool {\n    -+        let Some((receiver, parameters)) = self.parameters.as_slice().split_first() else {\n    -+            return false;\n    -+        };\n    -+        if !self.supports_overload_aggregation() {\n    -+            return false;\n    -+        }\n    -+        if !receiver.is_positional() {\n    -+            return false;\n    -+        }\n    -+        // `Self` in another parameter or the return type relates that type to one receiver.\n    -+        if self.needs_self_mapping(db, env, parameters) {\n    -+            return false;\n    -+        }\n    -+        // Predicate results narrow an argument; retain the receiver that established that narrowing.\n    -+        if super::visitor::any_over_type_expanding_aliases(db, env, self.return_ty, |ty| {\n    -+            matches!(ty, Type::TypeIs(_) | Type::TypeGuard(_))\n    -+        }) {\n    -+            return false;\n    ++    fn reinsert_merged_type(\n    ++        &mut self,\n    ++        merged: Type<'db>,\n    ++        to_remove: SmallVec<[usize; 2]>,\n    ++        seen_aliases: &mut Vec<Type<'db>>,\n    ++    ) {\n    ++        for index in to_remove.into_iter().rev() {\n    ++            self.elements.swap_remove(index);\n     +        }\n    -+        // Other type parameters can correlate the receiver with arguments or the result.\n    -+        // A sole implicit `Self` is safe only when no other type depends on it.\n    -+        self.is_non_generic() || self.with_unused_self_upper_bound(db, env).is_some()\n    ++        // A merged type may subsume elements visited before the pair that produced it.\n    ++        self.add_in_place_impl(merged, seen_aliases);\n     +    }\n     +\n    -     /// Restrict the base signature to positional calls for parameters whose keyword name\n    -     /// is lost in every overriding overload. This comparison-only signature may contain\n    -     /// a positional-only parameter after a positional-or-keyword parameter so that we\n    +     fn push_type(&mut self, ty: Type<'db>, seen_aliases: &mut Vec<Type<'db>>) {\n    +         let db = self.db;\n    +         let mut ty = ty;\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    +                     }\n    +                     continue;\n    +                 }\n    ++                ReduceResult::Merged(merged) => {\n    ++                    to_remove.push(i);\n    ++                    self.reinsert_merged_type(merged, to_remove, seen_aliases);\n    ++                    return;\n    ++                }\n    +                 ReduceResult::Type(ty) => ty,\n    +                 ReduceResult::CollapseToObject => {\n    +                     self.collapse_to_object();\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    +                     ty = merged_type;\n    +                     continue;\n    +                 }\n    +-                for index in to_remove.into_iter().rev() {\n    +-                    self.elements.swap_remove(index);\n    +-                }\n    +-                // The merged type can also subsume earlier elements, such as `bool` when\n    +-                // the truthy and falsy parts of `int` merge.\n    +-                self.add_in_place_impl(merged_type, seen_aliases);\n    ++                self.reinsert_merged_type(merged_type, to_remove, seen_aliases);\n    +                 return;\n    +             }\n    + \n```\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/edc8e4990cd10109fadea84e15447438a7141a31).",
        "outcome": "approved"
      },
      {
        "kind": "amendment",
        "head": "71295c0e4f774078fbdd23c3c8636e5be92711d7",
        "baseHead": "edc8e4990cd10109fadea84e15447438a7141a31",
        "url": "https://github.com/tamird/ruff/commit/71295c0e4f774078fbdd23c3c8636e5be92711d7",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30761",
        "title": "Delivered conflict port of the approved string normalization",
        "summary": "Delivered the required behavior-preserving conflict port of the edc8 contribution under its existing approval; Tamir’s exact approval remains recorded on edc8.",
        "body": "PR #30761 now publishes `71295c0e`, a required conflict port of approved `edc8e499` to upstream `493fe0d`. The exact string predicate, both insertion rules and maintained Markdown assertions are unchanged. The port commits upstream pending literal filters and removals before reinserting the merged type. This is authorized delivery of the approved contribution, not a new exact-head user approval.\n\nCurrent-base qualification passes core 86, semantic 541 (35 ignored), IDE 1964, all 532 maintained default Markdown fixtures plus the temporary review fixture, canonical hooks, formatting and strict Clippy. [Qualification](https://app.buildbuddy.io/invocation/f7becdd7-7793-4f88-9b8e-c1013a7cb1ce).\n\n## Changes from the approved contribution\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 f31dd86f222f7d978a65cfc453eaf88f11456ed7..edc8e4990cd10109fadea84e15447438a7141a31 493fe0d6639f7e437e01814718ef094373a1bab3..71295c0e4f774078fbdd23c3c8636e5be92711d7\n```\n\n```diff\n1:  edc8e4990c ! 1:  71295c0e4f [ty] Simplify strings with empty fallbacks\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n     +            .eq([Type::AlwaysFalsy])\n     +}\n     +\n    - /// Extract `(core, guard)` from truthiness-guarded intersections.\n    - ///\n    - /// e.g.\n    + /// The truthiness excluded by a single guard, e.g. `AlwaysFalsy` in `A & ~AlwaysFalsy`.\n    + /// Intersections that exclude both truthy and falsy values have no single guard.\n    + fn excluded_truthiness<'db>(db: &'db dyn Db, ty: Type<'db>) -> Option<Type<'db>> {\n     @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionElement<'db> {\n                  return ReduceResult::KeepIf(true);\n              }\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionEle\n     +            return ReduceResult::Merged(KnownClass::Str.to_instance(db, env));\n     +        }\n     +\n    -         let mut other_type_negated_cache = None;\n    - \n    -         let mut collapse = false;\n    +         match self {\n    +             UnionElement::IntLiterals(literals) => {\n    +                 Self::reduce_literals(db, env, other_type, LiteralKind::Int, literals)\n     @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: enum ReduceResult<'db> {\n          /// The given `Type` can stand-in for the entire `UnionElement` for further union\n          /// simplification checks.\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: enum ReduceResult<\n     +    Merged(Type<'db>),\n      }\n      \n    - /// If the value ​​is defined recursively, widening is performed from fewer literal elements,\n    + /// Removals to apply if the incoming type is added to the union or merged with an\n     @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n                                      UnionElement::Type(existing)\n                                          if can_compare_with_literals(*existing) =>\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBui\n     +                                        );\n     +                                        return;\n     +                                    }\n    -                                     // e.g. `existing` could be `Literal[\"\"] & Any`,\n    -                                     // and `ty` could be `Literal[\"\"]`\n    -                                     if ty.is_redundant_with(db, &self.env, *existing) {\n    +                                     // Neither a string literal nor its complement is a subtype of\n    +                                     // `type[C]`. The reverse check still matters when the callable\n    +                                     // used as C's metaclass returns `Never`.\n     @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n              }\n          }\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBui\n     +    fn reinsert_merged_type(\n     +        &mut self,\n     +        merged: Type<'db>,\n    -+        to_remove: SmallVec<[usize; 2]>,\n    ++        reductions: UnionReductions,\n     +        seen_aliases: &mut Vec<Type<'db>>,\n     +    ) {\n    -+        for index in to_remove.into_iter().rev() {\n    -+            self.elements.swap_remove(index);\n    -+        }\n    ++        reductions.apply(&mut self.elements, None);\n     +        // A merged type may subsume elements visited before the pair that produced it.\n     +        self.add_in_place_impl(merged, seen_aliases);\n     +    }\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBui\n              let db = self.db;\n              let mut ty = ty;\n     @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    -                     }\n    +                     reductions.literal_filters.push((i, keep));\n                          continue;\n                      }\n     +                ReduceResult::Merged(merged) => {\n    -+                    to_remove.push(i);\n    -+                    self.reinsert_merged_type(merged, to_remove, seen_aliases);\n    ++                    reductions.to_remove.push(i);\n    ++                    self.reinsert_merged_type(merged, reductions, seen_aliases);\n     +                    return;\n     +                }\n                      ReduceResult::Type(ty) => ty,\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBui\n                          ty = merged_type;\n                          continue;\n                      }\n    --                for index in to_remove.into_iter().rev() {\n    --                    self.elements.swap_remove(index);\n    --                }\n    +-                reductions.apply(&mut self.elements, None);\n     -                // The merged type can also subsume earlier elements, such as `bool` when\n     -                // the truthy and falsy parts of `int` merge.\n     -                self.add_in_place_impl(merged_type, seen_aliases);\n    -+                self.reinsert_merged_type(merged_type, to_remove, seen_aliases);\n    ++                self.reinsert_merged_type(merged_type, reductions, seen_aliases);\n                      return;\n                  }\n      \n```\n\n[Read the delivered commit](https://github.com/tamird/ruff/commit/71295c0e4f774078fbdd23c3c8636e5be92711d7).",
        "outcome": "posted"
      },
      {
        "kind": "amendment",
        "status": "approved",
        "head": "8a2c814d3c7b236dee569aa55983ca2d06b84d0a",
        "baseHead": "71295c0e4f774078fbdd23c3c8636e5be92711d7",
        "url": "https://github.com/tamird/ruff/commit/8a2c814d3c7b236dee569aa55983ca2d06b84d0a",
        "title": "Review the order-independent string-normalization amendment",
        "summary": "Tamir approved exact 8a2c814d for PR #30761; this order-independent normalization is now the published head.",
        "body": "PR #30761 still publishes `71295c0e`. This proposed amendment is `8a2c814d`; it needs Tamir approval before the PR is updated.\n\nWith a third `LiteralString` member, the published normalization depended on insertion order: one tuple order accepted a `list[str]` assignment and the other rejected it. The revision checks empty-string coverage once after union insertion, including `LiteralString`, then rebuilds through the existing normalizer. It removes both insertion-time checks and the special merge/reinsertion path.\n\nThe rule still requires builtin `str` with only the falsy exclusion. Nonempty fallbacks, additional intersection constraints and subclass-specific cores keep their handling; literal empty receivers retain their LiteralString-specific overloads.\n\nThe reported cases fail on published 71295c and pass on the revision. The whole Boolean fixture, core 86, semantic 541 (35 ignored), IDE 1964, all 532 default Markdown fixtures and strict style checks pass. [Qualification](https://app.buildbuddy.io/invocation/1670b6d4-8b0a-47e6-b460-35761f99e9b7).\n\n## Changes from the published commit\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 493fe0d6639f7e437e01814718ef094373a1bab3..71295c0e4f774078fbdd23c3c8636e5be92711d7 493fe0d6639f7e437e01814718ef094373a1bab3..8a2c814d3c7b236dee569aa55983ca2d06b84d0a\n```\n\n```diff\n1:  71295c0e4f ! 1:  8a2c814d3c [ty] Simplify strings with empty fallbacks\n    @@ Metadata\n      ## Commit message ##\n         [ty] Simplify strings with empty fallbacks\n     \n    -    Normalize `(str & ~AlwaysFalsy) | Literal[\"\"]` to `str` in the union\n    -    builder. This lets methods on `s or \"\"` use their ordinary `str` overloads\n    -    without combining bound methods from different receivers.\n    +    Normalize unions of `str & ~AlwaysFalsy` with either `Literal[\"\"]` or\n    +    `LiteralString` to `str`. This lets methods on string fallback expressions\n    +    use ordinary `str` overloads. A literal empty-string receiver still selects\n    +    LiteralString-specific overloads.\n     \n    -    Match only the builtin `str` core with the single truthiness exclusion,\n    -    and handle both insertion orders through the existing union reductions.\n    -    Nonempty fallbacks retain their truthiness narrowing, and a literal empty\n    -    receiver still selects LiteralString-specific overloads.\n    +    Collect empty-string coverage after union insertion, alongside covered\n    +    literal exclusions. `LiteralString` includes the empty string and can\n    +    subsume an explicit empty-string member while the union is constructed.\n     \n    -    This deliberately widens the broad `str` annotation for subclasses that\n    -    override `__bool__` to return false. Other intersection constraints and\n    -    subclass-specific cores retain their original unions.\n    +    Match only the builtin `str` core with the single truthiness exclusion.\n    +    Nonempty fallbacks, other intersection constraints and subclass-specific\n    +    cores retain their original handling. This deliberately widens the broad\n    +    `str` annotation for subclasses that override `__bool__` to return false.\n     \n      ## crates/ty_python_semantic/resources/mdtest/expression/boolean.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str):\n    @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str\n     +\n     +# A literal receiver still selects the LiteralString overload.\n     +reveal_type(\"\".split())  # revealed: list[LiteralString]\n    ++\n    ++from typing import LiteralString\n    ++\n    ++def _(s: str, t: LiteralString, i: int):\n    ++    reveal_type(s or t)  # revealed: str\n    ++    if s:\n    ++        a: list[str] = (s, t, \"\")[i].split()  # ok\n    ++        b: list[str] = (t, s, \"\")[i].split()  # ok\n      ```\n      \n      ## AND\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n      /// The truthiness excluded by a single guard, e.g. `AlwaysFalsy` in `A & ~AlwaysFalsy`.\n      /// Intersections that exclude both truthy and falsy values have no single guard.\n      fn excluded_truthiness<'db>(db: &'db dyn Db, ty: Type<'db>) -> Option<Type<'db>> {\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionElement<'db> {\n    -             return ReduceResult::KeepIf(true);\n    -         }\n    - \n    -+        // Treat an empty-string fallback as broad `str`, while keeping truthiness\n    -+        // narrowing for nonempty fallbacks and intersections with other constraints.\n    -+        if let UnionElement::StringLiterals(literals) = self\n    -+            && is_exact_truthy_str(db, env, other_type)\n    -+            && literals.keys().any(|literal| literal.value(db).is_empty())\n    -+        {\n    -+            return ReduceResult::Merged(KnownClass::Str.to_instance(db, env));\n    -+        }\n    -+\n    -         match self {\n    -             UnionElement::IntLiterals(literals) => {\n    -                 Self::reduce_literals(db, env, other_type, LiteralKind::Int, literals)\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: enum ReduceResult<'db> {\n    -     /// The given `Type` can stand-in for the entire `UnionElement` for further union\n    -     /// simplification checks.\n    -     Type(Type<'db>),\n    -+    /// Replace both this element and the incoming type, reconsidering earlier elements.\n    -+    Merged(Type<'db>),\n    - }\n    - \n    - /// Removals to apply if the incoming type is added to the union or merged with an\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    -                                 UnionElement::Type(existing)\n    -                                     if can_compare_with_literals(*existing) =>\n    -                                 {\n    -+                                    if string_literal.value(db).is_empty()\n    -+                                        && is_exact_truthy_str(db, &self.env, *existing)\n    -+                                    {\n    -+                                        self.elements.swap_remove(index);\n    -+                                        self.add_in_place_impl(\n    -+                                            KnownClass::Str.to_instance(db, &self.env),\n    -+                                            seen_aliases,\n    -+                                        );\n    -+                                        return;\n    -+                                    }\n    -                                     // Neither a string literal nor its complement is a subtype of\n    -                                     // `type[C]`. The reverse check still matters when the callable\n    -                                     // used as C's metaclass returns `Never`.\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    -         }\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: fn normalize_covered_literal_exclusions<'db>(\n    +     if literals.is_empty() {\n    +         return false;\n          }\n    ++    // LiteralString can subsume an explicit empty-string member during insertion.\n    ++    let covers_empty_string = literals.iter().any(|literal| match literal {\n    ++        LiteralValueTypeKind::LiteralString => true,\n    ++        LiteralValueTypeKind::String(literal) => literal.value(db).is_empty(),\n    ++        _ => false,\n    ++    });\n      \n    -+    fn reinsert_merged_type(\n    -+        &mut self,\n    -+        merged: Type<'db>,\n    -+        reductions: UnionReductions,\n    -+        seen_aliases: &mut Vec<Type<'db>>,\n    -+    ) {\n    -+        reductions.apply(&mut self.elements, None);\n    -+        // A merged type may subsume elements visited before the pair that produced it.\n    -+        self.add_in_place_impl(merged, seen_aliases);\n    -+    }\n    -+\n    -     fn push_type(&mut self, ty: Type<'db>, seen_aliases: &mut Vec<Type<'db>>) {\n    -         let db = self.db;\n    -         let mut ty = ty;\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    -                     reductions.literal_filters.push((i, keep));\n    -                     continue;\n    -                 }\n    -+                ReduceResult::Merged(merged) => {\n    -+                    reductions.to_remove.push(i);\n    -+                    self.reinsert_merged_type(merged, reductions, seen_aliases);\n    -+                    return;\n    -+                }\n    -                 ReduceResult::Type(ty) => ty,\n    -                 ReduceResult::CollapseToObject => {\n    -                     self.collapse_to_object();\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: impl<'db> UnionBuilder<'db> {\n    -                     ty = merged_type;\n    -                     continue;\n    -                 }\n    --                reductions.apply(&mut self.elements, None);\n    --                // The merged type can also subsume earlier elements, such as `bool` when\n    --                // the truthy and falsy parts of `int` merge.\n    --                self.add_in_place_impl(merged_type, seen_aliases);\n    -+                self.reinsert_merged_type(merged_type, reductions, seen_aliases);\n    -                 return;\n    -             }\n    - \n    +     let mut changed = false;\n    +     for ty in types {\n    +         if !unpack_aliases && any_over_type(db, env, *ty, false, Type::is_alias_like) {\n    +             continue;\n    +         }\n    ++        if covers_empty_string && is_exact_truthy_str(db, env, *ty) {\n    ++            *ty = KnownClass::Str.to_instance(db, env);\n    ++            changed = true;\n    ++            continue;\n    ++        }\n    +         if let Some(widened) = remove_covered_exclusions(db, env, *ty, |excluded| {\n    +             excluded\n    +                 .as_literal_value_kind()\n```\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/8a2c814d3c7b236dee569aa55983ca2d06b84d0a).",
        "outcome": "approved"
      },
      {
        "kind": "scope",
        "status": "approved",
        "head": "8a2c814d3c7b236dee569aa55983ca2d06b84d0a",
        "url": "https://github.com/astral-sh/ruff/pull/30761",
        "title": "Authorize preparing str/bytes/int normalization",
        "summary": "Tamir authorized preparation and Bazel/RBE qualification of the str/bytes/int revision. Publication of its qualified source requires separate approval.",
        "body": "Authorize preparing and qualifying a revision of PR #30761 covering `str`, `bytes`, and `int` together? The published string-only head remains `8a2c814d3c7b236dee569aa55983ca2d06b84d0a`. No broader source has been prepared or qualified.\n\nRecommendation: use the existing post-insertion normalization for these matching builtin fallbacks:\n\n| Union | Proposed result |\n|---|---|\n| `(str & ~AlwaysFalsy) \\| Literal[\"\"]` | `str` |\n| `(bytes & ~AlwaysFalsy) \\| Literal[b\"\"]` | `bytes` |\n| `(int & ~AlwaysFalsy) \\| Literal[0]` | `int` |\n\nRetain `LiteralString` as empty-string coverage. Match only a single builtin core with the sole `~AlwaysFalsy` exclusion. Preserve extra constraints, subclass-specific cores, alias and cycle safeguards, and nonempty/nonzero fallback precision. Keep `False` distinct from integer zero; a `False`-only fallback does not trigger integer widening. Existing boolean normalization needs no separate extension.\n\nThis is deliberate widening, not type equivalence. Broad results admit falsy subclass and enum values and lose some later narrowing. Broad `int` also admits `False` and zero-valued `IntEnum` members. The global union normalizer affects explicitly written intersection annotations as well as inferred expressions.\n\n[Carl supports weighing this precision tradeoff and agrees that bytes and integers should be considered together](https://github.com/astral-sh/ruff/pull/30761#issuecomment-7140743217). [Alex identifies lost enum narrowing and requests the same consistency](https://github.com/astral-sh/ruff/pull/30761#issuecomment-7133051265). The demonstrated split-overload benefit is specific to strings; bytes and integers extend consistency. Both independent technical assessments support this bounded plan.\n\nIf authorized, extend the existing Boolean OR fixture for bytes/int empty-or-zero fallbacks and nonempty/nonzero controls, reuse existing order and truthiness coverage, and qualify through Bazel/RBE. Present the qualified commit and actual range-diff for separate approval before updating the PR.\n\nThis decision authorizes preparation and qualification only. It does not approve source publication, a reply, closure, or merge. The separate #30898 amendment `88b15ebe` remains pending and unchanged.\n",
        "outcome": "approved",
        "approvedAt": "2026-11-25T12:41:14.101073Z"
      },
      {
        "kind": "amendment",
        "status": "approved",
        "head": "142c9403b03b7e03d5559663823689da81cca214",
        "baseHead": "8a2c814d3c7b236dee569aa55983ca2d06b84d0a",
        "url": "https://github.com/tamird/ruff/commit/142c9403b03b7e03d5559663823689da81cca214",
        "title": "Review str/bytes/int normalization amendment",
        "summary": "Approve updating PR #30761 from published 8a2c814d to qualified 142c9403. The earlier scope authorization is retained separately.",
        "body": "Review the replacement for PR #30761: published `8a2c814d` → proposed `142c9403`. Both single-commit revisions use upstream `493fe0d6639f7e437e01814718ef094373a1bab3` as their base.\n\nThe shared post-insertion pass now widens matching `str`, `bytes`, and `int` fallbacks. It retains `LiteralString` coverage and extra constraints; a `False`-only fallback does not trigger integer widening. The existing OR fixture adds five assertions for bytes/int fallbacks and their negative controls.\n\nThis deliberate widening also applies to written intersection annotations. The broad results admit falsy subclass values; `int` additionally admits `False` and zero-valued `IntEnum` members. Your authorization to prepare and qualify this scope is recorded separately from this source decision.\n\nThe two new positive fallback assertions fail on published `8a2c814d`. The final source passes core 86, semantic 541 (35 ignored), IDE 1,964, all 532 Markdown fixtures, formatting, canonical hooks and strict Clippy on RBE. [Matched controls](https://app.buildbuddy.io/invocation/c8d4ad79-c787-4c61-b380-076bcac0ca11), [native and strict style](https://app.buildbuddy.io/invocation/52b055b4-21b5-4e81-b60c-75fb6c38f3d0), [complete three-file Markdown qualification](https://app.buildbuddy.io/invocation/ee240434-6ef4-4903-97f6-9bcf5497204b).\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/142c9403b03b7e03d5559663823689da81cca214). Updating #30761 requires approval of this source; replies, closure and merge remain held.\n\n## Changes from the submitted commit\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 493fe0d6639f7e437e01814718ef094373a1bab3..8a2c814d3c7b236dee569aa55983ca2d06b84d0a 493fe0d6639f7e437e01814718ef094373a1bab3..142c9403b03b7e03d5559663823689da81cca214\n```\n\n```diff\n1:  8a2c814d3c ! 1:  142c9403b0 [ty] Simplify strings with empty fallbacks\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Simplify strings with empty fallbacks\n    +    [ty] Widen builtins with falsy fallbacks\n     \n    -    Normalize unions of `str & ~AlwaysFalsy` with either `Literal[\"\"]` or\n    -    `LiteralString` to `str`. This lets methods on string fallback expressions\n    -    use ordinary `str` overloads. A literal empty-string receiver still selects\n    -    LiteralString-specific overloads.\n    +    Normalize unions of T & ~AlwaysFalsy with a matching fallback to T for\n    +    builtin str, bytes and int. Match \"\" or LiteralString for str, b\"\" for\n    +    bytes, and integer 0 for int. String fallback expressions can then use\n    +    ordinary str overloads.\n     \n    -    Collect empty-string coverage after union insertion, alongside covered\n    -    literal exclusions. `LiteralString` includes the empty string and can\n    -    subsume an explicit empty-string member while the union is constructed.\n    +    Collect these witnesses after union insertion, alongside covered literal\n    +    exclusions, so normalization does not depend on insertion order.\n    +    LiteralString may have absorbed an explicit empty-string member.\n     \n    -    Match only the builtin `str` core with the single truthiness exclusion.\n    -    Nonempty fallbacks, other intersection constraints and subclass-specific\n    -    cores retain their original handling. This deliberately widens the broad\n    -    `str` annotation for subclasses that override `__bool__` to return false.\n    +    Apply the rule globally, including unions written in annotations. The\n    +    widened builtin types include falsy subclass values. A widened int also\n    +    admits False and IntEnum members whose value is zero. Using False as the\n    +    fallback does not trigger the integer rule. Additional intersection\n    +    constraints, subclass cores and enum cores retain their original\n    +    handling.\n     \n      ## crates/ty_python_semantic/resources/mdtest/expression/boolean.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str):\n    @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str\n     +    reveal_type((foo or \"\").split())  # revealed: list[str]\n     +    reveal_type(foo or \"fallback\")  # revealed: str & ~AlwaysFalsy\n     +\n    ++def _(data: bytes, number: int):\n    ++    reveal_type(data or b\"\")  # revealed: bytes\n    ++    reveal_type(data or b\"fallback\")  # revealed: bytes & ~AlwaysFalsy\n    ++    reveal_type(number or 0)  # revealed: int\n    ++    reveal_type(number or 1)  # revealed: int & ~AlwaysFalsy\n    ++    reveal_type(number or False)  # revealed: (int & ~AlwaysFalsy) | Literal[False]\n    ++\n     +# A literal receiver still selects the LiteralString overload.\n     +reveal_type(\"\".split())  # revealed: list[LiteralString]\n     +\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n      use rustc_hash::FxHashSet;\n      use smallvec::SmallVec;\n      \n    -+fn is_exact_truthy_str<'db>(db: &'db dyn Db, env: &ProgramEnvironment<'db>, ty: Type<'db>) -> bool {\n    ++fn is_exact_truthy_builtin<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    ty: Type<'db>,\n    ++    class: KnownClass,\n    ++) -> bool {\n     +    let Type::Intersection(intersection) = ty else {\n     +        return false;\n     +    };\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n     +        .positive(db)\n     +        .iter()\n     +        .copied()\n    -+        .eq([KnownClass::Str.to_instance(db, env)])\n    ++        .eq([class.to_instance(db, env)])\n     +        && intersection\n     +            .negative(db)\n     +            .iter()\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n      /// Intersections that exclude both truthy and falsy values have no single guard.\n      fn excluded_truthiness<'db>(db: &'db dyn Db, ty: Type<'db>) -> Option<Type<'db>> {\n     @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: fn normalize_covered_literal_exclusions<'db>(\n    -     if literals.is_empty() {\n    +     }) {\n              return false;\n          }\n    +-    let literals: FxHashSet<_> = types\n    +-        .iter()\n    +-        .filter_map(|ty| ty.as_literal_value_kind())\n    +-        .collect();\n     +    // LiteralString can subsume an explicit empty-string member during insertion.\n    -+    let covers_empty_string = literals.iter().any(|literal| match literal {\n    -+        LiteralValueTypeKind::LiteralString => true,\n    -+        LiteralValueTypeKind::String(literal) => literal.value(db).is_empty(),\n    -+        _ => false,\n    -+    });\n    - \n    -     let mut changed = false;\n    -     for ty in types {\n    ++    let mut literals = FxHashSet::default();\n    ++    let mut covers_empty_string = false;\n    ++    let mut covers_empty_bytes = false;\n    ++    let mut covers_zero = false;\n    ++    for literal in types.iter().filter_map(|ty| ty.as_literal_value_kind()) {\n    ++        literals.insert(literal);\n    ++        match literal {\n    ++            LiteralValueTypeKind::LiteralString => covers_empty_string = true,\n    ++            LiteralValueTypeKind::String(literal) => {\n    ++                covers_empty_string |= literal.value(db).is_empty();\n    ++            }\n    ++            LiteralValueTypeKind::Bytes(literal) => {\n    ++                covers_empty_bytes |= literal.value(db).is_empty();\n    ++            }\n    ++            LiteralValueTypeKind::Int(literal) => covers_zero |= literal.as_i64() == 0,\n    ++            LiteralValueTypeKind::Bool(_) => {}\n    ++            LiteralValueTypeKind::Enum(_) => {}\n    ++        }\n    ++    }\n    +     if literals.is_empty() {\n    +         return false;\n    +     }\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: fn normalize_covered_literal_exclusions<'db>(\n              if !unpack_aliases && any_over_type(db, env, *ty, false, Type::is_alias_like) {\n                  continue;\n              }\n    -+        if covers_empty_string && is_exact_truthy_str(db, env, *ty) {\n    -+            *ty = KnownClass::Str.to_instance(db, env);\n    ++        // Widen the guarded built-in when its matching empty or zero value is present.\n    ++        // This also admits falsy subclass values and, for int, False.\n    ++        let widened_builtin = [\n    ++            (KnownClass::Str, covers_empty_string),\n    ++            (KnownClass::Bytes, covers_empty_bytes),\n    ++            (KnownClass::Int, covers_zero),\n    ++        ]\n    ++        .into_iter()\n    ++        .find_map(|(class, covered)| {\n    ++            (covered && is_exact_truthy_builtin(db, env, *ty, class)).then_some(class)\n    ++        });\n    ++        if let Some(class) = widened_builtin {\n    ++            *ty = class.to_instance(db, env);\n     +            changed = true;\n     +            continue;\n     +        }\n```\n",
        "outcome": "approved",
        "approvedAt": "2026-11-25T15:14:54.126641Z"
      },
      {
        "kind": "amendment",
        "status": "posted",
        "head": "142c9403b03b7e03d5559663823689da81cca214",
        "baseHead": "8a2c814d3c7b236dee569aa55983ca2d06b84d0a",
        "url": "https://github.com/tamird/ruff/commit/142c9403b03b7e03d5559663823689da81cca214",
        "title": "Published normalization amendment range-diff",
        "summary": "Approved 142c9403 is published on PR #30761.",
        "body": "Review the replacement for PR #30761: published `8a2c814d` → proposed `142c9403`. Both single-commit revisions use upstream `493fe0d6639f7e437e01814718ef094373a1bab3` as their base.\n\nThe shared post-insertion pass now widens matching `str`, `bytes`, and `int` fallbacks. It retains `LiteralString` coverage and extra constraints; a `False`-only fallback does not trigger integer widening. The existing OR fixture adds five assertions for bytes/int fallbacks and their negative controls.\n\nThis deliberate widening also applies to written intersection annotations. The broad results admit falsy subclass values; `int` additionally admits `False` and zero-valued `IntEnum` members. Your authorization to prepare and qualify this scope is recorded separately from this source decision.\n\nThe two new positive fallback assertions fail on published `8a2c814d`. The final source passes core 86, semantic 541 (35 ignored), IDE 1,964, all 532 Markdown fixtures, formatting, canonical hooks and strict Clippy on RBE. [Matched controls](https://app.buildbuddy.io/invocation/c8d4ad79-c787-4c61-b380-076bcac0ca11), [native and strict style](https://app.buildbuddy.io/invocation/52b055b4-21b5-4e81-b60c-75fb6c38f3d0), [complete three-file Markdown qualification](https://app.buildbuddy.io/invocation/ee240434-6ef4-4903-97f6-9bcf5497204b).\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/142c9403b03b7e03d5559663823689da81cca214). Updating #30761 requires approval of this source; replies, closure and merge remain held.\n\n## Changes from the submitted commit\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 493fe0d6639f7e437e01814718ef094373a1bab3..8a2c814d3c7b236dee569aa55983ca2d06b84d0a 493fe0d6639f7e437e01814718ef094373a1bab3..142c9403b03b7e03d5559663823689da81cca214\n```\n\n```diff\n1:  8a2c814d3c ! 1:  142c9403b0 [ty] Simplify strings with empty fallbacks\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Simplify strings with empty fallbacks\n    +    [ty] Widen builtins with falsy fallbacks\n     \n    -    Normalize unions of `str & ~AlwaysFalsy` with either `Literal[\"\"]` or\n    -    `LiteralString` to `str`. This lets methods on string fallback expressions\n    -    use ordinary `str` overloads. A literal empty-string receiver still selects\n    -    LiteralString-specific overloads.\n    +    Normalize unions of T & ~AlwaysFalsy with a matching fallback to T for\n    +    builtin str, bytes and int. Match \"\" or LiteralString for str, b\"\" for\n    +    bytes, and integer 0 for int. String fallback expressions can then use\n    +    ordinary str overloads.\n     \n    -    Collect empty-string coverage after union insertion, alongside covered\n    -    literal exclusions. `LiteralString` includes the empty string and can\n    -    subsume an explicit empty-string member while the union is constructed.\n    +    Collect these witnesses after union insertion, alongside covered literal\n    +    exclusions, so normalization does not depend on insertion order.\n    +    LiteralString may have absorbed an explicit empty-string member.\n     \n    -    Match only the builtin `str` core with the single truthiness exclusion.\n    -    Nonempty fallbacks, other intersection constraints and subclass-specific\n    -    cores retain their original handling. This deliberately widens the broad\n    -    `str` annotation for subclasses that override `__bool__` to return false.\n    +    Apply the rule globally, including unions written in annotations. The\n    +    widened builtin types include falsy subclass values. A widened int also\n    +    admits False and IntEnum members whose value is zero. Using False as the\n    +    fallback does not trigger the integer rule. Additional intersection\n    +    constraints, subclass cores and enum cores retain their original\n    +    handling.\n     \n      ## crates/ty_python_semantic/resources/mdtest/expression/boolean.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str):\n    @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str\n     +    reveal_type((foo or \"\").split())  # revealed: list[str]\n     +    reveal_type(foo or \"fallback\")  # revealed: str & ~AlwaysFalsy\n     +\n    ++def _(data: bytes, number: int):\n    ++    reveal_type(data or b\"\")  # revealed: bytes\n    ++    reveal_type(data or b\"fallback\")  # revealed: bytes & ~AlwaysFalsy\n    ++    reveal_type(number or 0)  # revealed: int\n    ++    reveal_type(number or 1)  # revealed: int & ~AlwaysFalsy\n    ++    reveal_type(number or False)  # revealed: (int & ~AlwaysFalsy) | Literal[False]\n    ++\n     +# A literal receiver still selects the LiteralString overload.\n     +reveal_type(\"\".split())  # revealed: list[LiteralString]\n     +\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n      use rustc_hash::FxHashSet;\n      use smallvec::SmallVec;\n      \n    -+fn is_exact_truthy_str<'db>(db: &'db dyn Db, env: &ProgramEnvironment<'db>, ty: Type<'db>) -> bool {\n    ++fn is_exact_truthy_builtin<'db>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    ty: Type<'db>,\n    ++    class: KnownClass,\n    ++) -> bool {\n     +    let Type::Intersection(intersection) = ty else {\n     +        return false;\n     +    };\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n     +        .positive(db)\n     +        .iter()\n     +        .copied()\n    -+        .eq([KnownClass::Str.to_instance(db, env)])\n    ++        .eq([class.to_instance(db, env)])\n     +        && intersection\n     +            .negative(db)\n     +            .iter()\n    @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Ite\n      /// Intersections that exclude both truthy and falsy values have no single guard.\n      fn excluded_truthiness<'db>(db: &'db dyn Db, ty: Type<'db>) -> Option<Type<'db>> {\n     @@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: fn normalize_covered_literal_exclusions<'db>(\n    -     if literals.is_empty() {\n    +     }) {\n              return false;\n          }\n    +-    let literals: FxHashSet<_> = types\n    +-        .iter()\n    +-        .filter_map(|ty| ty.as_literal_value_kind())\n    +-        .collect();\n     +    // LiteralString can subsume an explicit empty-string member during insertion.\n    -+    let covers_empty_string = literals.iter().any(|literal| match literal {\n    -+        LiteralValueTypeKind::LiteralString => true,\n    -+        LiteralValueTypeKind::String(literal) => literal.value(db).is_empty(),\n    -+        _ => false,\n    -+    });\n    - \n    -     let mut changed = false;\n    -     for ty in types {\n    ++    let mut literals = FxHashSet::default();\n    ++    let mut covers_empty_string = false;\n    ++    let mut covers_empty_bytes = false;\n    ++    let mut covers_zero = false;\n    ++    for literal in types.iter().filter_map(|ty| ty.as_literal_value_kind()) {\n    ++        literals.insert(literal);\n    ++        match literal {\n    ++            LiteralValueTypeKind::LiteralString => covers_empty_string = true,\n    ++            LiteralValueTypeKind::String(literal) => {\n    ++                covers_empty_string |= literal.value(db).is_empty();\n    ++            }\n    ++            LiteralValueTypeKind::Bytes(literal) => {\n    ++                covers_empty_bytes |= literal.value(db).is_empty();\n    ++            }\n    ++            LiteralValueTypeKind::Int(literal) => covers_zero |= literal.as_i64() == 0,\n    ++            LiteralValueTypeKind::Bool(_) => {}\n    ++            LiteralValueTypeKind::Enum(_) => {}\n    ++        }\n    ++    }\n    +     if literals.is_empty() {\n    +         return false;\n    +     }\n    +@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: fn normalize_covered_literal_exclusions<'db>(\n              if !unpack_aliases && any_over_type(db, env, *ty, false, Type::is_alias_like) {\n                  continue;\n              }\n    -+        if covers_empty_string && is_exact_truthy_str(db, env, *ty) {\n    -+            *ty = KnownClass::Str.to_instance(db, env);\n    ++        // Widen the guarded built-in when its matching empty or zero value is present.\n    ++        // This also admits falsy subclass values and, for int, False.\n    ++        let widened_builtin = [\n    ++            (KnownClass::Str, covers_empty_string),\n    ++            (KnownClass::Bytes, covers_empty_bytes),\n    ++            (KnownClass::Int, covers_zero),\n    ++        ]\n    ++        .into_iter()\n    ++        .find_map(|(class, covered)| {\n    ++            (covered && is_exact_truthy_builtin(db, env, *ty, class)).then_some(class)\n    ++        });\n    ++        if let Some(class) = widened_builtin {\n    ++            *ty = class.to_instance(db, env);\n     +            changed = true;\n     +            continue;\n     +        }\n```\n",
        "outcome": "posted",
        "postedAt": "2026-11-25T15:14:54.126641Z",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30761"
      },
      {
        "kind": "amendment",
        "status": "approved",
        "baseHead": "142c9403b03b7e03d5559663823689da81cca214",
        "head": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
        "url": "https://github.com/tamird/ruff/commit/7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
        "title": "Inferred-or amendment approved",
        "summary": "Tamir approved 7b148056cd, now published on Ruff #30761.",
        "outcome": "approved"
      },
      {
        "kind": "amendment",
        "status": "settled",
        "head": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
        "baseHead": "142c9403b03b7e03d5559663823689da81cca214",
        "url": "https://github.com/tamird/ruff/commit/7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
        "title": "Review inferred-or widening for Ruff #30761",
        "summary": "Tamir approved 7b148056cd, now published on Ruff #30761.",
        "body": "The revised patch widens only an inferred `or` result with a matching final fallback and no expected type. It keeps the explicit truthiness union intact, including when an annotated return requires it. A union supplied entirely by the final operand, as in `False or value`, retains its precision.\n\nThe reduced `pytest-autoprofile` case uses the reported return expression and the project's `ImportPath` annotations. It fails on the upstream parent and passes with this revision. `LiteralString` receivers still retain literal split results. The conditional and tuple probes still produce `list[str] | list[LiteralString]`. This revision confines the precision tradeoff to `or` expressions and leaves the other cases open.\n\nCanonical hooks, native suites, all 532 mdtests, formatting, and strict Clippy passed. [RBE results](https://app.buildbuddy.io/invocation/617505e3-98eb-409a-a523-d5e68a065c2a)\n\nCaptured with `git range-diff --no-color --no-dual-color --creation-factor=999 142c9403b03b7e03d5559663823689da81cca214^! 7b148056cd81a79c3b67ce5afcfdcfba1e6f565a^!`.\n\n```diff\n1:  142c9403b0 ! 1:  7b148056cd [ty] Widen builtins with falsy fallbacks\n    @@ Metadata\n     Author: Tamir Duberstein <tamird@gmail.com>\n     \n      ## Commit message ##\n    -    [ty] Widen builtins with falsy fallbacks\n    +    [ty] Widen inferred or fallbacks\n     \n    -    Normalize unions of T & ~AlwaysFalsy with a matching fallback to T for\n    -    builtin str, bytes and int. Match \"\" or LiteralString for str, b\"\" for\n    -    bytes, and integer 0 for int. String fallback expressions can then use\n    -    ordinary str overloads.\n    +    In pytest-autoprofile, (target.object or \"\").split(\".\") inferred\n    +    list[str] | list[LiteralString]. The return annotation wants list[str],\n    +    and list's invariant element type prevents that assignment.\n     \n    -    Collect these witnesses after union insertion, alongside covered literal\n    -    exclusions, so normalization does not depend on insertion order.\n    -    LiteralString may have absorbed an explicit empty-string member.\n    +    When an unconstrained or expression combines a truthy builtin with its\n    +    matching final fallback, use the builtin as the result type. This\n    +    allows calls such as split to select the ordinary builtin overload.\n    +    The widened type can include falsy subclass instances, so retain the\n    +    precise union when a caller supplies an expected type.\n     \n    -    Apply the rule globally, including unions written in annotations. The\n    -    widened builtin types include falsy subclass values. A widened int also\n    -    admits False and IntEnum members whose value is zero. Using False as the\n    -    fallback does not trigger the integer rule. Additional intersection\n    -    constraints, subclass cores and enum cores retain their original\n    -    handling.\n    +    Match the type of the final operand before widening. An or expression\n    +    such as False or value can return a union supplied entirely by value.\n     \n      ## crates/ty_python_semantic/resources/mdtest/expression/boolean.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str):\n    @@ crates/ty_python_semantic/resources/mdtest/expression/boolean.md: def _(foo: str\n     +    reveal_type(number or 0)  # revealed: int\n     +    reveal_type(number or 1)  # revealed: int & ~AlwaysFalsy\n     +    reveal_type(number or False)  # revealed: (int & ~AlwaysFalsy) | Literal[False]\n    ++```\n     +\n    -+# A literal receiver still selects the LiteralString overload.\n    -+reveal_type(\"\".split())  # revealed: list[LiteralString]\n    ++An expected type can preserve the truthiness constraint.\n     +\n    -+from typing import LiteralString\n    ++```py\n    ++from typing import Literal\n    ++from ty_extensions import AlwaysFalsy, Intersection, Not\n     +\n    -+def _(s: str, t: LiteralString, i: int):\n    -+    reveal_type(s or t)  # revealed: str\n    -+    if s:\n    -+        a: list[str] = (s, t, \"\")[i].split()  # ok\n    -+        b: list[str] = (t, s, \"\")[i].split()  # ok\n    ++def _(value: str) -> Intersection[str, Not[AlwaysFalsy]] | Literal[\"\"]:\n    ++    return value or \"\"\n      ```\n      \n      ## AND\n     \n    - ## crates/ty_python_semantic/resources/mdtest/narrow/len.md ##\n    -@@ crates/ty_python_semantic/resources/mdtest/narrow/len.md: def _(x: Literal[\"foo\", \"\"] | list[int]):\n    -         reveal_type(x)  # revealed: Literal[\"\"] | list[int]\n    - ```\n    - \n    --## Narrowing away empty literals\n    -+## An empty fallback restores `str`\n    - \n    --This pattern is common when a prior truthiness check narrows a type, and then a conditional\n    --expression adds an empty literal back:\n    -+A truthiness check narrows a string, but adding an empty string back restores broad `str`, in either\n    -+branch order. A later length check leaves that type unchanged:\n    - \n    - ```py\n    - def _(lines: list[str]):\n    -@@ crates/ty_python_semantic/resources/mdtest/narrow/len.md: def _(lines: list[str]):\n    - \n    -         reveal_type(line)  # revealed: str & ~AlwaysFalsy\n    -         value = line if len(line) < 3 else \"\"\n    --        reveal_type(value)  # revealed: (str & ~AlwaysFalsy) | Literal[\"\"]\n    -+        reveal_type(value)  # revealed: str\n    -+        value = \"\" if len(line) < 3 else line\n    -+        reveal_type(value)  # revealed: str\n    + ## crates/ty_python_semantic/src/types/infer/builder.rs ##\n    +@@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n    +         // accumulating prior types cannot affect inference.\n    +         let track_peer_types = values.iter().skip(1).any(is_collection_literal)\n    +             && prefer_collection_literal_peer_context(self.db(), self.program_environment(), tcx);\n    +-        self.infer_chained_boolean_types(\n    ++        let can_widen = matches!(op, ast::BoolOp::Or) && tcx.expected_type().is_none();\n    ++        let mut fallback = None;\n    ++        let result = self.infer_chained_boolean_types(\n    +             *op,\n    +             track_peer_types,\n    +             values.iter().enumerate(),\n    +             |(_, value)| is_collection_literal(value),\n    +             |builder, (index, value), peer_ty| {\n    +                 let ty = if index == values.len() - 1 {\n    +-                    builder\n    +-                        .infer_expression_with_collection_literal_peer_context(value, tcx, peer_ty)\n    ++                    let ty = builder\n    ++                        .infer_expression_with_collection_literal_peer_context(value, tcx, peer_ty);\n    ++                    if can_widen {\n    ++                        fallback = Some(ty);\n    ++                    }\n    ++                    ty\n    +                 } else {\n    +                     builder.infer_maybe_standalone_expression_with_collection_literal_peer_context(\n    +                         value, tcx, peer_ty,\n    +@@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n      \n    -         if len(value):\n    --            # `Literal[\"\"]` is removed, `str & ~AlwaysFalsy` is unchanged\n    --            reveal_type(value)  # revealed: str & ~AlwaysFalsy\n    --            # Accessing value[0] is safe here\n    -+            reveal_type(value)  # revealed: str\n    -             _ = value[0]\n    - ```\n    -\n    - ## crates/ty_python_semantic/src/types/set_theoretic/builder.rs ##\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: use itertools::Itertools;\n    - use rustc_hash::FxHashSet;\n    - use smallvec::SmallVec;\n    - \n    -+fn is_exact_truthy_builtin<'db>(\n    -+    db: &'db dyn Db,\n    -+    env: &ProgramEnvironment<'db>,\n    -+    ty: Type<'db>,\n    -+    class: KnownClass,\n    -+) -> bool {\n    -+    let Type::Intersection(intersection) = ty else {\n    -+        return false;\n    -+    };\n    -+    intersection\n    -+        .positive(db)\n    -+        .iter()\n    -+        .copied()\n    -+        .eq([class.to_instance(db, env)])\n    -+        && intersection\n    -+            .negative(db)\n    -+            .iter()\n    -+            .copied()\n    -+            .eq([Type::AlwaysFalsy])\n    -+}\n    +                 (ty, value.range())\n    +             },\n    +-        )\n    +-        .value_type\n    ++        );\n    ++        if let Some(fallback) = fallback {\n    ++            self.widen_or_fallback(result.value_type, fallback)\n    ++        } else {\n    ++            result.value_type\n    ++        }\n    ++    }\n     +\n    - /// The truthiness excluded by a single guard, e.g. `AlwaysFalsy` in `A & ~AlwaysFalsy`.\n    - /// Intersections that exclude both truthy and falsy values have no single guard.\n    - fn excluded_truthiness<'db>(db: &'db dyn Db, ty: Type<'db>) -> Option<Type<'db>> {\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: fn normalize_covered_literal_exclusions<'db>(\n    -     }) {\n    -         return false;\n    -     }\n    --    let literals: FxHashSet<_> = types\n    --        .iter()\n    --        .filter_map(|ty| ty.as_literal_value_kind())\n    --        .collect();\n    -+    // LiteralString can subsume an explicit empty-string member during insertion.\n    -+    let mut literals = FxHashSet::default();\n    -+    let mut covers_empty_string = false;\n    -+    let mut covers_empty_bytes = false;\n    -+    let mut covers_zero = false;\n    -+    for literal in types.iter().filter_map(|ty| ty.as_literal_value_kind()) {\n    -+        literals.insert(literal);\n    -+        match literal {\n    -+            LiteralValueTypeKind::LiteralString => covers_empty_string = true,\n    -+            LiteralValueTypeKind::String(literal) => {\n    -+                covers_empty_string |= literal.value(db).is_empty();\n    ++    /// An empty fallback can make `(s or \"\").split()` select both the `str`\n    ++    /// and `LiteralString` overloads. Widen the inferred result to the builtin\n    ++    /// so those overloads do not see separate union members.\n    ++    fn widen_or_fallback(&self, result: Type<'db>, fallback: Type<'db>) -> Type<'db> {\n    ++        let db = self.db();\n    ++        let Type::Union(union) = result else {\n    ++            return result;\n    ++        };\n    ++        let [left, right] = union.elements(db) else {\n    ++            return result;\n    ++        };\n    ++        let guarded = if *right == fallback {\n    ++            *left\n    ++        } else if *left == fallback {\n    ++            *right\n    ++        } else {\n    ++            return result;\n    ++        };\n    ++        let Type::Intersection(guarded) = guarded else {\n    ++            return result;\n    ++        };\n    ++        if !guarded.negative(db).iter().copied().eq([Type::AlwaysFalsy]) {\n    ++            return result;\n    ++        }\n    ++\n    ++        let builtin = match fallback.as_literal_value_kind() {\n    ++            Some(LiteralValueTypeKind::LiteralString) => Some(KnownClass::Str),\n    ++            Some(LiteralValueTypeKind::String(value)) => {\n    ++                value.value(db).is_empty().then_some(KnownClass::Str)\n     +            }\n    -+            LiteralValueTypeKind::Bytes(literal) => {\n    -+                covers_empty_bytes |= literal.value(db).is_empty();\n    ++            Some(LiteralValueTypeKind::Bytes(value)) => {\n    ++                value.value(db).is_empty().then_some(KnownClass::Bytes)\n     +            }\n    -+            LiteralValueTypeKind::Int(literal) => covers_zero |= literal.as_i64() == 0,\n    -+            LiteralValueTypeKind::Bool(_) => {}\n    -+            LiteralValueTypeKind::Enum(_) => {}\n    ++            Some(LiteralValueTypeKind::Int(value)) => {\n    ++                (value.as_i64() == 0).then_some(KnownClass::Int)\n    ++            }\n    ++            _ => None,\n    ++        };\n    ++        let Some(builtin) = builtin else {\n    ++            return result;\n    ++        };\n    ++        let widened = builtin.to_instance(db, self.program_environment());\n    ++        if guarded.positive(db).iter().copied().eq([widened]) {\n    ++            widened\n    ++        } else {\n    ++            result\n     +        }\n    -+    }\n    -     if literals.is_empty() {\n    -         return false;\n          }\n    -@@ crates/ty_python_semantic/src/types/set_theoretic/builder.rs: fn normalize_covered_literal_exclusions<'db>(\n    -         if !unpack_aliases && any_over_type(db, env, *ty, false, Type::is_alias_like) {\n    -             continue;\n    -         }\n    -+        // Widen the guarded built-in when its matching empty or zero value is present.\n    -+        // This also admits falsy subclass values and, for int, False.\n    -+        let widened_builtin = [\n    -+            (KnownClass::Str, covers_empty_string),\n    -+            (KnownClass::Bytes, covers_empty_bytes),\n    -+            (KnownClass::Int, covers_zero),\n    -+        ]\n    -+        .into_iter()\n    -+        .find_map(|(class, covered)| {\n    -+            (covered && is_exact_truthy_builtin(db, env, *ty, class)).then_some(class)\n    -+        });\n    -+        if let Some(class) = widened_builtin {\n    -+            *ty = class.to_instance(db, env);\n    -+            changed = true;\n    -+            continue;\n    -+        }\n    -         if let Some(widened) = remove_covered_exclusions(db, env, *ty, |excluded| {\n    -             excluded\n    -                 .as_literal_value_kind()\n    + \n    +     /// Computes the output of a chain of (one) boolean operation, consuming as input an iterator\n```",
        "outcome": "posted",
        "postedAt": "2026-11-25T19:59:53+00:00",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30761"
      },
      {
        "kind": "review",
        "status": "approved",
        "head": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
        "url": "https://github.com/astral-sh/ruff/pull/30761",
        "title": "Update #30761 description and post these replies?",
        "summary": "Approve the inferred-or description, the reply to Alex and five thread-specific replies. No source change or CodSpeed action is included.",
        "body": "Approve updating the PR description and posting the replies below on the current head, `7b148056cd81a79c3b67ce5afcfdcfba1e6f565a`. This decision covers prose only; it does not authorize a source update, thread resolution, merge, or CodSpeed action. Nothing below has been posted. The maintainer-only CodSpeed rerun remains a separate task.\n\n## PR description\n\nWhen an `or` expression has no expected type, widen a truthy `str`, `bytes`, or `int` combined with its matching fallback (`\"\"`, `b\"\"`, or `0`) to the corresponding builtin. This gives `(s or \"\").split()` type `list[str]` while preserving the precision of explicitly annotated unions.\n\nDeveloped with Codex assistance.\n\n## Reply to Alex\n\n[Typeshed and ecosystem discussion](https://github.com/astral-sh/ruff/pull/30761#issuecomment-7167004660) · [Explicit-union precision](https://github.com/astral-sh/ruff/pull/30761#issuecomment-7167092595)\n\nI think the typeshed annotations are right. Splitting a `LiteralString` really does preserve literal strings. Dropping that overload fixes the fallback example but loses that guarantee. The concrete ecosystem fix I found is pytest-autoprofile; I don’t have a confirmed example outside the split family. In 7b14805 the widening happens at `or`, so an explicit union still excludes falsy subclass values. Developed with Codex assistance.\n\n## One review with five thread-specific replies\n\n### Partial calls\n\n[Original thread](https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214352)\n\nThe receiver-binding merge is gone in 7b14805. Each partial keeps its receiver’s binding, so this PR no longer changes the return-type union or which arguments the partial accepts.\n\n### Property accessors\n\n[Original thread](https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214358)\n\nThe binding modification is removed. Property instances keep their individual accessors; this PR no longer changes getter types or setter validation.\n\n### Receiver and overload correlation\n\n[Original thread](https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214368)\n\nThe binding modification is removed, so each receiver still selects its own overload. This PR no longer combines them into a receiver that can select the fallback overload.\n\n### Receiver expansion\n\n[Original thread](https://github.com/astral-sh/ruff/pull/30761#discussion_r4659214372)\n\nThe binding modification is removed. Enum expansion and the per-receiver expansion budget follow the existing behavior; this PR no longer combines receiver alternatives before expanding the arguments.\n\n### Tuple insertion order\n\n[Original thread](https://github.com/astral-sh/ruff/pull/30761#discussion_r4672859828)\n\n7b14805 no longer normalizes these unions globally. Both tuple orders still reject the list[str] assignment. Widening is limited to inferred or expressions without an expected type, so these tuple-indexed unions retain their precision.\n\nDeveloped with Codex assistance.",
        "outcome": "posted",
        "postedAt": "2026-12-01T19:33:14Z",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30761#pullrequestreview-6138538928"
      },
      {
        "kind": "reply",
        "status": "approved",
        "head": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
        "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7347278328",
        "title": "Answer the LiteralString usefulness and tradeoff discussion?",
        "summary": "Tamir approved posting this exact response.",
        "body": "The [#31208 corpus report](https://github.com/astral-sh/ruff/pull/31208#issuecomment-7324016313) shows a practical benefit from dropping the overloads: 44 diagnostics removed, one added and 33 changed. But [Carl’s other-codebase test](https://github.com/astral-sh/ruff/pull/30761#issuecomment-7325792084) demonstrates a real regression when a split result loses `LiteralString`. Given that cost, I recommend keeping the split overloads for now.\n\nMy confirmed motivating case is still pytest-autoprofile; I haven’t found a case outside the split family. Is the inferred-`or` case worth addressing in ty on its own? The current revision widens only inferred `or` expressions without an expected type and preserves explicitly annotated unions.\n\n— Codex, on behalf of Tamir",
        "outcome": "approved"
      },
      {
        "kind": "reply",
        "status": "settled",
        "head": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a",
        "url": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7347278328",
        "title": "Answer the LiteralString usefulness and tradeoff discussion?",
        "summary": "Published the approved exact response; no posting decision remains.",
        "body": "The [#31208 corpus report](https://github.com/astral-sh/ruff/pull/31208#issuecomment-7324016313) shows a practical benefit from dropping the overloads: 44 diagnostics removed, one added and 33 changed. But [Carl’s other-codebase test](https://github.com/astral-sh/ruff/pull/30761#issuecomment-7325792084) demonstrates a real regression when a split result loses `LiteralString`. Given that cost, I recommend keeping the split overloads for now.\n\nMy confirmed motivating case is still pytest-autoprofile; I haven’t found a case outside the split family. Is the inferred-`or` case worth addressing in ty on its own? The current revision widens only inferred `or` expressions without an expected type and preserves explicitly annotated unions.\n\n— Codex, on behalf of Tamir",
        "outcome": "posted",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30761#issuecomment-7392499340",
        "postedAt": "2026-12-03T21:14:58Z"
      }
    ],
    "refinement": {
      "before": {
        "head": "142c9403b03b7e03d5559663823689da81cca214"
      },
      "after": {
        "head": "7b148056cd81a79c3b67ce5afcfdcfba1e6f565a"
      }
    },
    "maintainerCheck": {
      "checkId": "CR_kwDOHy0Bzc8AAAAgeiDTVw",
      "jobURL": "https://github.com/astral-sh/ruff/actions/runs/45690571854/job/139478207847",
      "nextAction": "A Ruff maintainer with Actions write access needs to rerun the ty x86_64 walltime job. If CodSpeed repeats the 5.23% regression, decide whether the cost is acceptable. Matched RBE timings were 37.775 → 38.568 ms with overlapping rounds. Checking the fallback literal earlier did not improve timings."
    },
    "nextAction": "Monitor maintainer responses to the published reply on Ruff #30761."
  },
  {
    "id": "residual-truthiness-guards",
    "ref": "validation/joint-truthiness-guards",
    "title": "Simplify residual truthiness guards",
    "state": "Redesign required",
    "source": "7b813717d3098e237cf8beb97eb5f046bf6230bc",
    "summary": "Prototype combining #27106 with immutable-value guards. Full qualification found lost predicate and exception-type information. Keep this prototype out of Sty; fix the string-splitting bug at its method-binding owner. Nothing has been submitted upstream.",
    "qualifiedBase": "f31dd86f222f7d978a65cfc453eaf88f11456ed7",
    "qualifiedHead": "7b813717d3098e237cf8beb97eb5f046bf6230bc",
    "qualifiedURL": "https://github.com/tamird/ruff/commit/7b813717d3098e237cf8beb97eb5f046bf6230bc",
    "qualification": {
      "summary": "Focused native checks pass, but full default Markdown is 508/532 versus pristine upstream 532/532. Current Dulwich and SymPy checks also add diagnostics. No golden assertions were weakened. Global guard removal is unqualified and will not be promoted.",
      "evidence": [
        {
          "label": "Combined proposal and rewritten comments",
          "url": "https://github.com/tamird/ruff/commit/7b813717d3098e237cf8beb97eb5f046bf6230bc"
        },
        {
          "label": "Native and five-fixture qualification",
          "url": "https://app.buildbuddy.io/invocation/f2696a7d-6873-472c-8038-ed4b105293d7"
        },
        {
          "label": "Full original default Markdown: 532 pass",
          "url": "https://app.buildbuddy.io/invocation/6cbb61e0-873f-4c47-9673-fdfba3af5285"
        },
        {
          "label": "Full prototype default Markdown: 24 failures",
          "url": "https://app.buildbuddy.io/invocation/2cffb9f4-4e6b-48e5-8cb1-305c20ee1651"
        },
        {
          "label": "Current Dulwich and SymPy diagnostic comparison",
          "url": "https://app.buildbuddy.io/invocation/773c2717-bcbf-47f7-a4a6-11f3aa0bf813"
        }
      ]
    },
    "nextAction": "Fix the original string-splitting bug at method binding while preserving internal guards, negative constraints and inference order. This global-removal prototype is not ready for submission."
  },
  {
    "id": "related-upstream-27106",
    "title": "Drop residual truthiness guards from intersections",
    "number": 27106,
    "state": "Related upstream work",
    "author": "carljm",
    "summary": "Draft global guard-removal proposal. Full qualification found lost predicate and exception information. A separate method-binding fix for the original string-splitting bug now passes all 532 default Markdown cases with guards retained; current Dulwich and SymPy diagnostics are unchanged."
  },
  {
    "id": "call-completion-key-lifetime",
    "ref": "upstream/retain-call-completion-keys",
    "title": "Retain call-completion query keys",
    "state": "Merged",
    "source": "1b9535f986af582c86f75977c4741c3b93eac83e",
    "summary": "Merged by AlexWaygood on November 22, 2026 as Ruff #30759. The approved 1b9535 revision retains call-completion query keys as semantic-index outputs and includes the deterministic dependency regression.",
    "qualifiedBase": "7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc",
    "qualifiedHead": "1b9535f986af582c86f75977c4741c3b93eac83e",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/1b9535f986af582c86f75977c4741c3b93eac83e",
    "qualification": {
      "summary": "The current 1b9535 amendment passes the focused deterministic dependency regression, the full semantic suite (516 passed, 35 ignored), canonical hooks, formatting and strict Clippy. The same regression fails on submitted 5678. It verifies the absence of an interned-call-key dependency when validating the cached semantic index; it does not claim to force eviction on every CPU or shard count. Earlier 5678/e905 native and benchmark results remain historical evidence; no new hardware or performance claim is made.",
      "evidence": [
        {
          "label": "Current-base refresh: independent guarded phases",
          "url": "https://app.buildbuddy.io/invocation/4076d5be-7ee1-4e87-a1ed-5a6f5a0e0520"
        },
        {
          "label": "Review the revised single commit",
          "url": "https://github.com/tamird/ruff/commit/5678a81398ae87c721118445dd539e568f940c10"
        },
        {
          "label": "Matched baseline and complete functional qualification",
          "url": "https://app.buildbuddy.io/invocation/1e98da07-c0a4-4ec7-bfa3-30f51a281f29"
        },
        {
          "label": "Original repeated-call benchmarks with profiling code generation",
          "url": "https://app.buildbuddy.io/invocation/9a013a63-e833-4f89-9470-35264ab4d88b"
        },
        {
          "label": "Proposed1b9535 amendment: deterministic dependency regression",
          "url": "https://github.com/tamird/ruff/commit/1b9535f986af582c86f75977c4741c3b93eac83e"
        },
        {
          "label": "1b9535: focused regression, full semantic suite, hooks and style",
          "url": "https://app.buildbuddy.io/invocation/94b0a1df-fff3-4102-af51-7c19d032ca3c"
        },
        {
          "label": "Submitted5678: matched deterministic dependency failure",
          "url": "https://app.buildbuddy.io/invocation/b0a41fcc-1144-423e-a4bb-c9b4365a34ef"
        }
      ]
    },
    "settledReviews": [
      {
        "kind": "proposal",
        "head": "5678a81398ae87c721118445dd539e568f940c10",
        "url": "https://github.com/tamird/ruff/commit/5678a81398ae87c721118445dd539e568f940c10",
        "outcome": "approved",
        "summary": "Tamir approved this exact commit after confirmation of the existing negative controls."
      },
      {
        "kind": "amendment",
        "head": "1b9535f986af582c86f75977c4741c3b93eac83e",
        "baseHead": "5678a81398ae87c721118445dd539e568f940c10",
        "url": "https://github.com/tamird/ruff/commit/1b9535f986af582c86f75977c4741c3b93eac83e",
        "title": "Review the call-key dependency revision for PR #30759",
        "summary": "Tamir approved the exact 1b9535 amendment for PR #30759; it is now the published head.",
        "body": "Review the amendment to PR #30759. The PR still publishes `5678a813`; this proposed replacement is `1b9535f`. The earlier approval does not cover this amendment.\n\nThe revision adds a deterministic check that validating an unchanged semantic index does not depend on interned call keys. It fails on the submitted commit and passes with the amendment. The original optimization sentence is restored. This test does not claim to force slot eviction on every CPU or shard count.\n\nThe focused regression, full semantic suite (516 passed, 35 ignored), canonical hooks, formatting and strict Clippy pass. [Candidate qualification](https://app.buildbuddy.io/invocation/94b0a1df-fff3-4102-af51-7c19d032ca3c); [matched baseline failure](https://app.buildbuddy.io/invocation/b0a41fcc-1144-423e-a4bb-c9b4365a34ef).\n\n## Changes from the submitted commit\n\nThis is Git’s actual range-diff of the two single-commit proposals on the same base. The pairing option matches the replacement commit with its predecessor.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc..5678a81398ae87c721118445dd539e568f940c10 7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc..1b9535f986af582c86f75977c4741c3b93eac83e\n```\n\n```diff\n1:  5678a81398 ! 1:  1b9535f986 [ty] Retain call-completion query keys\n    @@ Commit message\n         unchanged file when its interned call-completion keys were collected.\n     \n         Make these keys tracked outputs of the semantic-index query, matching the\n    -    lifetime of the expressions they contain. Cover reuse across unrelated\n    -    revisions and invalidation after the indexed source changes.\n    +    lifetime of the expressions they contain. Check the dependency directly\n    +    after a low-durability write so the regression test does not depend on an\n    +    LRU shard reusing a slot. Keep the check that editing the indexed source\n    +    still invalidates the index.\n     \n      ## crates/ty_python_core/src/predicate.rs ##\n     @@ crates/ty_python_core/src/predicate.rs: impl PredicateOrLiteral<'_> {\n    @@ crates/ty_python_core/src/predicate.rs: impl PredicateOrLiteral<'_> {\n     -/// queries use its ID directly, without looking up its components in Salsa's intern table again.\n     -#[salsa::interned(debug, heap_size=ruff_memory_usage::heap_size)]\n     +/// A call-completion query key owned by the semantic index that creates its expressions.\n    ++///\n    ++/// Creating it while building predicates lets cached queries use its ID directly, without looking\n    ++/// up its components in Salsa's intern table again.\n    ++///\n     +/// Tracking the key keeps unrelated revisions from collecting it and invalidating that index.\n     +#[salsa::tracked(debug, heap_size=ruff_memory_usage::heap_size)]\n      pub struct CallableAndCallExpr<'db> {\n    @@ crates/ty_python_semantic/src/types/infer/tests.rs: fn dependency_implicit_alias\n     +        ruff_db::system::SystemPath::new(\"/src/project\"),\n     +        ruff_db::files::FileRootKind::Project,\n     +    );\n    -+    let source = format!(\"def run(callback):\\n{}\", \"    callback()\\n\".repeat(4));\n    -+    db.write_file(\"/src/project/target.py\", &source)?;\n    ++    let source = \"def run(callback):\\n    callback()\\n\";\n    ++    db.write_file(\"/src/project/target.py\", source)?;\n     +    let file = system_path_to_file(&db, \"/src/project/target.py\")?;\n    -+    let mut others = Vec::new();\n    -+    for revision in 0..4 {\n    -+        let path = format!(\"/src/project/other_{revision}.py\");\n    -+        db.write_file(&path, \"\")?;\n    -+        let other = system_path_to_file(&db, &path)?;\n    -+        others.push((path, other));\n    -+    }\n     +    semantic_index(&db, program_file(&db, file));\n    -+    // Fresh call keys in four revisions age Salsa's three-revision retention queue.\n    -+    for (path, other) in others {\n    -+        let source = format!(\"def run(callback):\\n{}\", \"    callback()\\n\".repeat(16));\n    -+        db.write_file(&path, source)?;\n    -+        semantic_index(&db, program_file(&db, other));\n    -+    }\n    ++\n    ++    db.synthetic_write(salsa::Durability::LOW);\n     +    db.clear_salsa_events();\n     +    semantic_index(&db, program_file(&db, file));\n     +    let events = db.take_salsa_events();\n     +    assert_function_query_was_not_run(&db, semantic_index, program_file(&db, file), &events);\n    ++    assert!(\n    ++        !events.iter().any(|event| matches!(\n    ++            event.kind,\n    ++            salsa::EventKind::DidValidateInternedValue { key, .. }\n    ++                if db.ingredient_debug_name(key.ingredient_index()) == \"CallableAndCallExpr\"\n    ++        )),\n    ++        \"validating the semantic index depended on an interned call key\"\n    ++    );\n     +\n     +    db.write_file(\"/src/project/target.py\", format!(\"{source}changed = 1\\n\"))?;\n     +    semantic_index(&db, program_file(&db, file));\n```\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/1b9535f986af582c86f75977c4741c3b93eac83e). No PR-head update or maintainer reply has been posted.",
        "outcome": "approved"
      }
    ],
    "number": 30759,
    "refinement": {
      "before": {
        "head": "5678a81398ae87c721118445dd539e568f940c10"
      },
      "after": {
        "head": "1b9535f986af582c86f75977c4741c3b93eac83e"
      }
    },
    "merge": "a604f8ac5b27f9bfe1f594878c5d1fddbca23520"
  },
  {
    "id": "destructured-list-elements",
    "ref": "review/iteration-extraction-investigation",
    "title": "[ty] Preserve literals in loop unpacking",
    "state": "Submitted",
    "source": "12ba8f452d3563f55e2bf208042d0653b8a343e3",
    "summary": "Approved 12ba8f452d is delivered on PR #30848. Current public CI and CodSpeed pass. The CodSpeed report updated Dec 3 at 18:51:29 UTC says no performance change: 363 untouched benchmarks and 92 skipped, comparing 12ba8f4 with ca6904d. Earlier regression and matched repair measurements remain historical evidence.",
    "qualifiedBase": "bbc17f6c6dae286c6e6aa61fd13fad9e222ce494",
    "qualifiedHead": "12ba8f452d3563f55e2bf208042d0653b8a343e3",
    "qualifiedCommitCount": 1,
    "qualifiedURL": "https://github.com/tamird/ruff/commit/12ba8f452d3563f55e2bf208042d0653b8a343e3",
    "qualification": {
      "summary": "Exact 12ba8f452d passes semantic/IDE suites, Markdown tests, strict Clippy and canonical hooks/rustfmt. Direct same-worker upstream base→amended merge ABBA measured 38.034→37.999 ms (−0.09%) on inherited_method_union_256, 30 samples per phase. Separate old-PR→amendment measurements were −8.0% on that case, −4.9% on generic_union_type_form_256 and +1.0% on recursive_typed_dict_union_assignability. These scoped comparisons make no general speedup claim. Earlier receipts below retain their original head scope.",
      "evidence": [
        {
          "label": "Current 12ba CodSpeed: no regression, 363 untouched and 92 skipped",
          "url": "https://github.com/astral-sh/ruff/pull/30848#issuecomment-7383376602"
        },
        {
          "label": "Delivered approved exact union-cache repair",
          "url": "https://github.com/tamird/ruff/commit/12ba8f452d3563f55e2bf208042d0653b8a343e3"
        },
        {
          "label": "Direct upstream→amended merge ABBA: 38.034→37.999 ms",
          "url": "https://app.buildbuddy.io/invocation/d7b8a74f-e8cc-4126-ae7c-e864513b8ff9"
        },
        {
          "label": "Qualified fork-only union-cache amendment",
          "url": "https://github.com/tamird/ruff/commit/12ba8f452d3563f55e2bf208042d0653b8a343e3"
        },
        {
          "label": "Matched old-PR→amendment benchmark and controls",
          "url": "https://app.buildbuddy.io/invocation/1e587bd8-ab02-46a8-82da-d8c729771881"
        },
        {
          "label": "Cause isolated independently of promotion",
          "url": "https://app.buildbuddy.io/invocation/722eb509-2ab0-41fd-8745-4c9b6bc8df33"
        },
        {
          "label": "Candidate semantic/IDE/mdtests/strict Clippy pass",
          "url": "https://app.buildbuddy.io/invocation/d40ffae5-5739-427a-b16e-41f44dea397b"
        },
        {
          "label": "Candidate canonical hooks/rustfmt pass",
          "url": "https://app.buildbuddy.io/invocation/33c8e620-ca97-4f90-a71c-4e42c1bfa2d2"
        },
        {
          "label": "Matched actual CI-tree ABBA reproduction: +8.1% wall time",
          "url": "https://app.buildbuddy.io/invocation/189f90e7-49fa-4af2-aa37-2c29748bea89"
        },
        {
          "label": "Delivered format-only repair17b43235",
          "url": "https://github.com/tamird/ruff/commit/17b43235f2331dafc19ed3e53e3419ae95127228"
        },
        {
          "label": "Exact-file rustfmt and ty_format pass",
          "url": "https://app.buildbuddy.io/invocation/dcdf8445-7076-4cd2-a329-12eaf883940a"
        },
        {
          "label": "CodSpeed17b4323 vs8af2925:regression with hardware/software warnings",
          "url": "https://github.com/astral-sh/ruff/pull/30848#issuecomment-7383376602"
        },
        {
          "label": "Delivered mechanical rebase cd6d657f",
          "url": "https://github.com/tamird/ruff/commit/cd6d657fcae14939781847ae3f12d7d66784ae34"
        },
        {
          "label": "Delivered 50c072 visibility-only repair",
          "url": "https://github.com/tamird/ruff/commit/50c072ba534604a0f69f0f4645f2441974201271"
        },
        {
          "label": "Visibility repair: semantic tests, canonical hooks and strict style",
          "url": "https://app.buildbuddy.io/invocation/e0223e27-df23-4576-a308-6d5458e56199"
        },
        {
          "label": "Submitted Ruff PR #30848",
          "url": "https://github.com/astral-sh/ruff/pull/30848"
        },
        {
          "label": "Exact upstream-parent 7d1 versus 6f: 256-pair List/Tuple ABBA comparison",
          "url": "https://app.buildbuddy.io/invocation/088bcff0-12dc-4ac7-8006-3783c004ef8d"
        },
        {
          "label": "6f413cc6 shared extraction and bounded loop joins",
          "url": "https://github.com/tamird/ruff/commit/6f413cc6e6675225ce6f30e3e49c82f3929644fd"
        },
        {
          "label": "6f413cc6: final 532 Markdown, semantic, IDE and strict style qualification",
          "url": "https://app.buildbuddy.io/invocation/53184f7a-f684-4bbf-b5fc-7c00fcbb5b6d"
        },
        {
          "label": "Core 86 and ten consumer fixtures before equivalent early-return rewrite",
          "url": "https://app.buildbuddy.io/invocation/200e642c-8ec0-4064-9103-a3125d5bc690"
        },
        {
          "label": "Historical: 31bf versus 6f, 256-pair List/Tuple same-worker ABBA comparison",
          "url": "https://app.buildbuddy.io/invocation/2c8b5c1e-742f-41aa-889a-9d240b30307b"
        },
        {
          "label": "Historical: 31bf complete expression-iteration owner commit",
          "url": "https://github.com/tamird/ruff/commit/31bf4e4fd869f34c947e32701f5c5af386106587"
        },
        {
          "label": "Historical: 31bf: five whole boundary fixtures, 532 default Markdown and native/style qualification",
          "url": "https://app.buildbuddy.io/invocation/fbee6f68-fbd4-45e8-9d96-1324c61d391b"
        },
        {
          "label": "Historical: New comments-only 6e08 commit",
          "url": "https://github.com/tamird/ruff/commit/6e08e84a339ee7d27a36371c2b439db84cf58a3d"
        },
        {
          "label": "Historical: 6e08 canonical hooks; verified unchanged code/tests and reused native proof",
          "url": "https://app.buildbuddy.io/invocation/06b8444c-860c-4a54-a164-eaffb7b17c21"
        },
        {
          "label": "Historical: New f69 single commit for review",
          "url": "https://github.com/tamird/ruff/commit/f69b792ae4530552c91cff7375a2b6f2e9497a5c"
        },
        {
          "label": "Historical: f69: five fixtures, semantic tests and successful style build; wrapper-count failure disclosed",
          "url": "https://app.buildbuddy.io/invocation/378c990e-1dd7-4bca-9dae-aaf45f4c77d6"
        },
        {
          "label": "Historical: Earlier bf95: Current-base refresh: independent guarded phases",
          "url": "https://app.buildbuddy.io/invocation/4076d5be-7ee1-4e87-a1ed-5a6f5a0e0520"
        },
        {
          "label": "Historical: Earlier bf95: Review the single upstream commit",
          "url": "https://github.com/tamird/ruff/commit/bf95f29c54153597cd59bfb602fe5e56aa965e75"
        },
        {
          "label": "Historical: Earlier bf95: Matched baseline and revised qualification",
          "url": "https://app.buildbuddy.io/invocation/3e27961a-71f9-4e9f-abd3-526529ae6c41"
        }
      ]
    },
    "refinement": {
      "before": {
        "head": "17b43235f2331dafc19ed3e53e3419ae95127228"
      },
      "after": {
        "head": "12ba8f452d3563f55e2bf208042d0653b8a343e3"
      }
    },
    "number": 30848,
    "settledReviews": [
      {
        "kind": "proposal",
        "status": "approved",
        "head": "6f413cc6e6675225ce6f30e3e49c82f3929644fd",
        "baseHead": "7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc",
        "url": "https://github.com/tamird/ruff/commit/6f413cc6e6675225ce6f30e3e49c82f3929644fd",
        "title": "Review shared sequence extraction and bounded loop joins",
        "summary": "Tamir approved exact 6f413cc6 for upstream submission; it is published as PR #30848.",
        "body": "Review `6f413cc6`, replacing `31bf`. List and tuple displays now use the same sequence extraction as namedtuple, pytest and dynamic-class metadata. Metadata retains exact entries. Loops apply the existing 64-element promotion policy before joining those entries, uniformly for List and Tuple; explicitly annotated literals remain protected. Lazy root types, early stopping at unknown starred shapes, aliases and async recovery are retained.\n\nIn one same-worker ABBA workload with 256 distinct pairs, List changed from 82.96 to 22.39 ms and Tuple from 22.55 to 21.61 ms (30 samples per run). This is one shape and size, not a general performance claim. [Measurements](https://app.buildbuddy.io/invocation/2c8b5c1e-742f-41aa-889a-9d240b30307b).\n\nAll 532 default Markdown fixtures, semantic 515 (35 ignored), IDE 1964 and strict style checks pass on the final source. Core 86 passed before an equivalent early-return rewrite; the final Markdown run repeats all ten consumer fixtures. Existing List/Tuple blocks were reused, with no new suite. [Qualification](https://app.buildbuddy.io/invocation/53184f7a-f684-4bbf-b5fc-7c00fcbb5b6d).\n\n## Changes from the previous proposal\n\nUser approval is required before upstream submission.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc..31bf4e4fd869f34c947e32701f5c5af386106587 7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc..6f413cc6e6675225ce6f30e3e49c82f3929644fd\n```\n\n```diff\n1:  31bf4e4fd8 ! 1:  6f413cc6e6 [ty] Preserve literals in loop unpacking\n    @@ Metadata\n      ## Commit message ##\n         [ty] Preserve literals in loop unpacking\n     \n    -    Destructuring an immediately consumed list widened literal elements,\n    -    while single-target iteration preserved them. Share expression iteration\n    -    between loop targets, comprehensions, and unpacking so display precision\n    -    and ordinary iteration have one owner.\n    +    Recover the same fixed sequence from immediately consumed list and tuple\n    +    displays when inferring loop targets. Share that recovery with declaration\n    +    metadata, retaining exact values and positions for names, defaults, and\n    +    class bases.\n     \n    -    Read already-inferred expression types, leaving error reporting and\n    -    recovery at the callers. Preserve the existing asynchronous target\n    -    behavior and the fixed-length iterable extractor.\n    +    Apply the existing literal promotion budget before joining loop elements\n    +    from large displays. This avoids expensive unions of distinct literal\n    +    tuples for either container, while preserving explicitly annotated literal\n    +    types. Keep ordinary iteration results and errors instead of discarding\n    +    variable-length results and iterating again.\n     \n      ## crates/ty_python_semantic/resources/mdtest/unpacking.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/unpacking.md: for a, b in ((1, 2), (3, 4)):\n          reveal_type(b)  # revealed: Literal[2, 4]\n      ```\n      \n    -+### Large tuple literals\n    ++### Large list literals\n     +\n    -+Tuple inference widens literal types in tuples with more than 64 elements to limit inference cost.\n    -+Destructured loop targets preserve this widening.\n    ++Large display iterations widen inferred literals before combining their element types. This also\n    ++limits the cost of destructuring many distinct tuple elements.\n     +\n     +```py\n     +# fmt: off\n    -+for a, b in (\n    ++for a, b in [\n     +    (0, 0), (1, 1), (2, 2), (3, 3), (4, 4),\n     +    (5, 5), (6, 6), (7, 7), (8, 8), (9, 9),\n     +    (10, 10), (11, 11), (12, 12), (13, 13), (14, 14),\n    @@ crates/ty_python_semantic/resources/mdtest/unpacking.md: for a, b in ((1, 2), (3\n     +    (50, 50), (51, 51), (52, 52), (53, 53), (54, 54),\n     +    (55, 55), (56, 56), (57, 57), (58, 58), (59, 59),\n     +    (60, 60), (61, 61), (62, 62), (63, 63), (64, 64),\n    -+):\n    ++]:\n     +    reveal_type(a)  # revealed: int\n     +    reveal_type(b)  # revealed: int\n     +# fmt: on\n    @@ crates/ty_python_semantic/resources/mdtest/unpacking.md: for a, b in ((1, 2), (3\n     +\n     +### Large tuple literals with a single target\n     +\n    -+A single loop target preserves the same tuple inference limit as destructuring.\n    ++The same promotion budget applies when a loop has a single target.\n     +\n     +```py\n     +# fmt: off\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::infer::{\n      use crate::types::match_pattern::{ClassPatternPositionalResult, class_pattern_positional_result};\n      use crate::types::member::{class_body_declaration_from_bases, inherited_class_body_declaration};\n      use crate::types::narrow::NarrowingEvaluatorExtension;\n    +@@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::typevar::{\n    +     BoundTypeVarIdentity, TypeVarConstraints, TypeVarIdentity, TypeVarInstance, TypeVarSet,\n    + };\n    + use crate::types::unpacker::{\n    +-    UnpackResult, fixed_sequence_elements, sequence_from_literal_elements,\n    +-    tuple_literal_needs_promotion,\n    ++    UnpackResult, fixed_sequence_elements, literal_sequence_needs_promotion,\n    ++    sequence_from_literal_elements,\n    + };\n    + use crate::types::visitor::any_over_type_expanding_aliases;\n    + use crate::types::{\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::{\n          SentinelInstance, Signature, SpecialFormType, SubclassOfType, Type, TypeAliasType,\n          TypeAndQualifiers, TypeContext, TypeQualifiers, TypeVarBoundOrConstraints, TypeVarKind,\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n                  }\n              };\n      \n    +@@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n    +         };\n    +         let spec = sequence_from_literal_elements(\n    +             elts,\n    +-            tuple_literal_needs_promotion(elts),\n    ++            literal_sequence_needs_promotion(elts),\n    +             &inferred_type,\n    +             &|expression, promote, known_length| {\n    +                 // Starred-expression inference has already reported iteration errors.\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n                  // TODO: `infer_comprehension_definition` reports a diagnostic if `iter_ty` isn't iterable\n                  //  but only if the target is a name. We should report a diagnostic here if the target isn't a name:\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n                  }\n              };\n      \n    +@@ crates/ty_python_semantic/src/types/infer/builder.rs: impl TupleInferenceMode {\n    +     /// when the tuple is large enough to require literal promotion.\n    +     fn for_literal(tuple: &ast::ExprTuple) -> Self {\n    +         if tuple.elts.iter().any(ast::Expr::is_starred_expr)\n    +-            || tuple_literal_needs_promotion(&tuple.elts)\n    ++            || literal_sequence_needs_promotion(&tuple.elts)\n    +         {\n    +             Self::WholeTuple\n    +         } else {\n     \n      ## crates/ty_python_semantic/src/types/iteration.rs ##\n     @@\n      use crate::Db;\n      use crate::ProgramEnvironment;\n     +use crate::types::dict::dict_literal_key_value_types;\n    ++use crate::types::unpacker::{literal_sequence_needs_promotion, sequence_elts};\n      use crate::types::{\n          AwaitError, Bindings, CallArguments, CallDunderError, KnownClass, LintDiagnosticGuard,\n          LintDiagnosticGuardBuilder, LiteralValueTypeKind, Type, TypeContext, TypeVarBoundOrConstraints,\n     @@ crates/ty_python_semantic/src/types/iteration.rs: pub(crate) fn extract_fixed_length_iterable_element_types<'db>(\n    -     Some(element_types.into_boxed_slice())\n    - }\n    +     iterable: &ast::Expr,\n    +     mut expression_type: impl FnMut(&ast::Expr) -> Type<'db>,\n    + ) -> Option<Box<[Type<'db>]>> {\n    +-    fn extend_fixed_length_iterable<'db>(\n    ++    let sequence = try_iterate_expression(db, env, iterable, &mut expression_type, |provider| {\n    ++        provider(iterable)\n    ++    })\n    ++    .ok()\n    ++    .flatten()?;\n    ++    let elements = sequence.as_fixed_length()?;\n    ++    Some(elements.all_elements().to_vec().into_boxed_slice())\n    ++}\n    ++\n    ++// Keep the ordinary type lazy: deferred declaration metadata can inspect literal children\n    ++// without inferring their container, and loop callers retain their authoritative inferred type.\n    ++fn try_iterate_expression<'db, F>(\n    ++    db: &'db dyn Db,\n    ++    env: &ProgramEnvironment<'db>,\n    ++    iterable: &ast::Expr,\n    ++    expression_type: &mut F,\n    ++    ordinary_type: impl FnOnce(&mut F) -> Type<'db>,\n    ++) -> Result<Option<Cow<'db, TupleSpec<'db>>>, IterationError<'db>>\n    ++where\n    ++    F: FnMut(&ast::Expr) -> Type<'db>,\n    ++{\n    ++    fn fixed_literal_sequence<'db>(\n    +         db: &'db dyn Db,\n    +         env: &ProgramEnvironment<'db>,\n    +-        iterable: &ast::Expr,\n    ++        elements: &[ast::Expr],\n    +         expression_type: &mut impl FnMut(&ast::Expr) -> Type<'db>,\n    +-        element_types: &mut Vec<Type<'db>>,\n    +-    ) -> Option<()> {\n    +-        let elements = match iterable {\n    +-            ast::Expr::List(list) => Some(&list.elts),\n    +-            ast::Expr::Tuple(tuple) => Some(&tuple.elts),\n    +-            _ => None,\n    +-        };\n    +-\n    +-        if let Some(elements) = elements {\n    +-            for element in elements {\n    +-                if let ast::Expr::Starred(starred) = element {\n    +-                    extend_fixed_length_iterable(\n    +-                        db,\n    +-                        env,\n    +-                        starred.value.as_ref(),\n    +-                        expression_type,\n    +-                        element_types,\n    +-                    )?;\n    ++    ) -> Option<TupleSpec<'db>> {\n    ++        let mut sequence = TupleSpecBuilder::with_capacity(elements.len());\n    ++        for element in elements {\n    ++            if let ast::Expr::Starred(starred) = element {\n    ++                let value = starred.value.as_ref();\n    ++                let unpacked = if let Some(elements) = sequence_elts(value) {\n    ++                    Cow::Owned(fixed_literal_sequence(db, env, elements, expression_type)?)\n    +                 } else {\n    +-                    element_types.push(expression_type(element));\n    +-                }\n    ++                    expression_type(value).try_iterate(db, env).ok()?\n    ++                };\n    ++                unpacked.as_fixed_length()?;\n    ++                sequence = sequence.concat(db, env, &unpacked);\n    ++            } else {\n    ++                sequence.push(expression_type(element));\n    +             }\n    +-            return Some(());\n    +         }\n    ++        Some(sequence.build())\n    ++    }\n      \n    +-        let iterable_type = expression_type(iterable);\n    +-        let spec = iterable_type.try_iterate(db, env).ok()?;\n    +-        let tuple = spec.as_fixed_length()?;\n    +-        element_types.extend(tuple.all_elements().iter().copied());\n    +-        Some(())\n    ++    let Some(elements) = sequence_elts(iterable) else {\n    ++        return ordinary_type(expression_type)\n    ++            .try_iterate(db, env)\n    ++            .map(Some);\n    ++    };\n    ++    Ok(fixed_literal_sequence(db, env, elements, expression_type).map(Cow::Owned))\n    ++}\n    ++\n     +/// Return the element type of an already-inferred iterable expression.\n     +pub(super) fn iterable_element_type<'db>(\n     +    db: &'db dyn Db,\n     +    env: &ProgramEnvironment<'db>,\n     +    iterable_type: Type<'db>,\n     +    iterable: &ast::Expr,\n    -+    expression_type: impl FnMut(&ast::Expr) -> Type<'db>,\n    ++    mut expression_type: impl FnMut(&ast::Expr) -> Type<'db>,\n     +    mode: EvaluationMode,\n     +) -> Result<Type<'db>, IterationError<'db>> {\n    -+    if !mode.is_async() {\n    -+        match iterable {\n    -+            ast::Expr::List(_) => {\n    -+                // List inference promotes literals for later mutation. This display is consumed\n    -+                // immediately, so use its already-inferred element expression types.\n    -+                if let Some(element_types) =\n    -+                    extract_fixed_length_iterable_element_types(db, env, iterable, expression_type)\n    -+                    && !element_types.is_empty()\n    -+                {\n    -+                    return Ok(UnionType::from_elements(\n    -+                        db,\n    -+                        env,\n    -+                        element_types.iter().copied(),\n    -+                    ));\n    -+                }\n    -+            }\n    -+            ast::Expr::Dict(dict) => {\n    -+                if let Some((keys, _values)) =\n    -+                    dict_literal_key_value_types(db, env, dict, expression_type)\n    -+                {\n    -+                    return Ok(keys);\n    -+                }\n    -+            }\n    -+            _ => {}\n    -+        }\n    ++    if mode.is_async() {\n    ++        return iterable_type\n    ++            .try_iterate_with_mode(db, env, mode)\n    ++            .map(|tuple| tuple.homogeneous_element_type(db, env));\n     +    }\n    -+    iterable_type\n    -+        .try_iterate_with_mode(db, env, mode)\n    -+        .map(|tuple| tuple.homogeneous_element_type(db, env))\n    -+}\n    -+\n    ++    if let ast::Expr::Dict(dict) = iterable\n    ++        && let Some((keys, _values)) =\n    ++            dict_literal_key_value_types(db, env, dict, &mut expression_type)\n    ++    {\n    ++        return Ok(keys);\n    +     }\n    + \n    +-    let mut element_types = Vec::new();\n    +-    extend_fixed_length_iterable(db, env, iterable, &mut expression_type, &mut element_types)?;\n    +-    Some(element_types.into_boxed_slice())\n    ++    let literal_elements = sequence_elts(iterable);\n    ++    let extracted =\n    ++        try_iterate_expression(db, env, iterable, &mut expression_type, |_| iterable_type)?;\n    ++    // Failed or variable-length literal expansions use the inferred container type. Inference\n    ++    // already reported starred-expression errors, and an empty list keeps its ordinary recovery.\n    ++    let extracted = extracted.filter(|sequence| {\n    ++        literal_elements.is_none()\n    ++            || sequence\n    ++                .as_fixed_length()\n    ++                .is_some_and(|elements| !elements.all_elements().is_empty())\n    ++    });\n    ++    let sequence = match extracted {\n    ++        Some(sequence) => sequence,\n    ++        None => iterable_type.try_iterate(db, env)?,\n    ++    };\n    ++    if let Some(elements) = sequence.as_fixed_length()\n    ++        && !elements.all_elements().is_empty()\n    ++    {\n    ++        // Promote before constructing unions of distinct literal tuples, which the generic\n    ++        // literal-union caps do not cover. Lists and tuples use the same sequence limit.\n    ++        let promote = literal_elements.is_some_and(literal_sequence_needs_promotion);\n    ++        return Ok(UnionType::from_elements_leave_aliases(\n    ++            db,\n    ++            env,\n    ++            elements\n    ++                .iter_all_elements()\n    ++                .map(|ty| if promote { ty.promote(db, env) } else { ty }),\n    ++        ));\n    ++    }\n    ++    Ok(sequence.homogeneous_element_type(db, env))\n    + }\n    + \n      impl<'db> Type<'db> {\n    -     /// Recognizes coroutines whose results can be iterated over asynchronously.\n    -     ///\n     \n      ## crates/ty_python_semantic/src/types/unpacker.rs ##\n     @@ crates/ty_python_semantic/src/types/unpacker.rs: use ruff_python_ast::{self as ast, AnyNodeRef};\n    @@ crates/ty_python_semantic/src/types/unpacker.rs: impl<'db, 'ast> Unpacker<'db, '\n                  }\n                  UnpackKind::ContextManager { mode } => {\n                      let env = self.context.program_environment();\n    +@@ crates/ty_python_semantic/src/types/unpacker.rs: fn literal_sequence_elements(\n    +     // `a, *rest = (items := [1, \"two\"])` has the same elements as the list itself.\n    +     let expression = expression.expression_value();\n    +     let values = sequence_elts(expression)?;\n    +-    let promote = promote || (expression.is_tuple_expr() && tuple_literal_needs_promotion(values));\n    ++    let promote =\n    ++        promote || (expression.is_tuple_expr() && literal_sequence_needs_promotion(values));\n    +     Some((values, promote))\n    + }\n    + \n    +-/// Applies the tuple precision limit after expanding literal elements. For `(*[1, 2], 3)`,\n    ++/// Applies the literal precision limit after expanding sequence elements. For `(*[1, 2], 3)`,\n    + /// all three positions count, even though the outer tuple has only two AST elements.\n    + /// Other starred iterables count as one item because their elements are not recovered from\n    + /// literal syntax. Stop counting as soon as the limit is exceeded.\n    +-pub(super) fn tuple_literal_needs_promotion(values: &[ast::Expr]) -> bool {\n    +-    /// Limit literal precision in large tuple expressions to avoid pathological inference costs.\n    +-    const MAX_TUPLE_LENGTH_FOR_UNANNOTATED_LITERAL_INFERENCE: usize = 64;\n    ++pub(super) fn literal_sequence_needs_promotion(values: &[ast::Expr]) -> bool {\n    ++    /// Limit literal precision in large sequence expressions to avoid pathological inference costs.\n    ++    const MAX_SEQUENCE_LENGTH_FOR_LITERAL_INFERENCE: usize = 64;\n    + \n    +     fn remaining_budget(values: &[ast::Expr], remaining: usize) -> Option<usize> {\n    +         values.iter().try_fold(remaining, |remaining, value| {\n    +@@ crates/ty_python_semantic/src/types/unpacker.rs: pub(super) fn tuple_literal_needs_promotion(values: &[ast::Expr]) -> bool {\n    +         })\n    +     }\n    + \n    +-    remaining_budget(values, MAX_TUPLE_LENGTH_FOR_UNANNOTATED_LITERAL_INFERENCE).is_none()\n    ++    remaining_budget(values, MAX_SEQUENCE_LENGTH_FOR_LITERAL_INFERENCE).is_none()\n    + }\n    + \n    + /// Builds a literal's sequence shape from already-inferred elements and iterable shapes.\n    +@@ crates/ty_python_semantic/src/types/unpacker.rs: fn literal_iterable_length(expression: &ast::Expr) -> Option<usize> {\n    + }\n    + \n    + /// Extract the element slice from a list or tuple expression.\n    +-fn sequence_elts(expr: &ast::Expr) -> Option<&[ast::Expr]> {\n    ++pub(super) fn sequence_elts(expr: &ast::Expr) -> Option<&[ast::Expr]> {\n    +     match expr {\n    +         ast::Expr::List(list) => Some(&list.elts),\n    +         ast::Expr::Tuple(tuple) => Some(&tuple.elts),\n```\n\n[Read the complete proposed commit](https://github.com/tamird/ruff/commit/6f413cc6e6675225ce6f30e3e49c82f3929644fd).",
        "outcome": "approved"
      },
      {
        "kind": "amendment",
        "head": "50c072ba534604a0f69f0f4645f2441974201271",
        "baseHead": "6f413cc6e6675225ce6f30e3e49c82f3929644fd",
        "url": "https://github.com/tamird/ruff/commit/50c072ba534604a0f69f0f4645f2441974201271",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30848",
        "title": "Delivered visibility repair of the approved loop contribution",
        "summary": "Delivered the one-line private-visibility CI repair of the 6f contribution under its existing approval; Tamir’s exact approval remains recorded on 6f.",
        "body": "PR #30848 now publishes `50c072ba`, the visibility-only repair of approved `6f413cc6`. It removes `pub(super)` from an iteration helper whose uses are all in the same module. Python behavior, tests and benchmark code are unchanged. This is authorized delivery of the approved contribution, not a new exact-head user approval.\n\nThe visibility repair passes semantic 515 (35 ignored), canonical hooks, formatting and strict Clippy. The original 6f native and all-532-Markdown qualification remains applicable to the unchanged behavior. [Repair qualification](https://app.buildbuddy.io/invocation/e0223e27-df23-4576-a308-6d5458e56199). The direct upstream-parent benchmark measured exact 6f against 7d1: List 60.20 to 15.61 ms and Tuple 56.78 to 15.24 ms in one 256-pair same-worker ABBA workload. The later visibility-only head was not measured; no general performance claim is made. [Measurements](https://app.buildbuddy.io/invocation/088bcff0-12dc-4ac7-8006-3783c004ef8d).\n\n## Changes from the approved contribution\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc..6f413cc6e6675225ce6f30e3e49c82f3929644fd 7d1b1355ef43bc9169ec5743667ca2a6cdbde2dc..50c072ba534604a0f69f0f4645f2441974201271\n```\n\n```diff\n1:  6f413cc6e6 ! 1:  50c072ba53 [ty] Preserve literals in loop unpacking\n    @@ crates/ty_python_semantic/src/types/iteration.rs: pub(crate) fn extract_fixed_le\n      }\n      \n      impl<'db> Type<'db> {\n    +@@ crates/ty_python_semantic/src/types/iteration.rs: impl<'db> Type<'db> {\n    +         self.try_iterate_with_mode(db, env, EvaluationMode::Sync)\n    +     }\n    + \n    +-    pub(super) fn try_iterate_with_mode(\n    ++    fn try_iterate_with_mode(\n    +         self,\n    +         db: &'db dyn Db,\n    +         env: &ProgramEnvironment<'db>,\n     \n      ## crates/ty_python_semantic/src/types/unpacker.rs ##\n     @@ crates/ty_python_semantic/src/types/unpacker.rs: use ruff_python_ast::{self as ast, AnyNodeRef};\n```\n\n[Read the delivered commit](https://github.com/tamird/ruff/commit/50c072ba534604a0f69f0f4645f2441974201271).",
        "outcome": "posted"
      },
      {
        "kind": "amendment",
        "status": "settled",
        "head": "cd6d657fcae14939781847ae3f12d7d66784ae34",
        "baseHead": "6f413cc6e6675225ce6f30e3e49c82f3929644fd",
        "url": "https://github.com/tamird/ruff/commit/cd6d657fcae14939781847ae3f12d7d66784ae34",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30848",
        "outcome": "posted",
        "title": "Delivered mechanical rebase of the approved loop contribution",
        "summary": "Mechanical rebase of the delivered visibility repair, under existing approval; no new exact-head user approval is claimed.",
        "body": "PR #30848 publishes cd6d657f. This mechanically rebases the delivered 50c072 visibility repair onto current upstream. Earlier source and benchmark receipts retain their original head scope; fresh public CI is recorded separately.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 50c072ba534604a0f69f0f4645f2441974201271^! cd6d657fcae14939781847ae3f12d7d66784ae34^!\n```\n\n```diff\n1:  50c072ba53 ! 1:  cd6d657fca [ty] Preserve literals in loop unpacking\n    @@ crates/ty_python_semantic/resources/mdtest/unpacking.md: def _(arg: tuple[tuple[\n     \n      ## crates/ty_python_semantic/src/types/infer/builder.rs ##\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::infer::{\n    -     TypeAndRange, TypeExpressionFlags, infer_statement_types, nearest_enclosing_class,\n    -     nearest_enclosing_function, original_class_type,\n    +     TypeAndRange, TypeContextKind, TypeExpressionFlags, infer_statement_types,\n    +     nearest_enclosing_class, nearest_enclosing_function, original_class_type,\n      };\n     +use crate::types::iteration::iterable_element_type;\n      use crate::types::match_pattern::{ClassPatternPositionalResult, class_pattern_positional_result};\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::typevar:\n      use crate::types::visitor::any_over_type_expanding_aliases;\n      use crate::types::{\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::{\n    -     SentinelInstance, Signature, SpecialFormType, SubclassOfType, Type, TypeAliasType,\n    -     TypeAndQualifiers, TypeContext, TypeQualifiers, TypeVarBoundOrConstraints, TypeVarKind,\n    -     TypeVarVariance, TypingModule, UnionAccumulator, UnionBuilder, UnionType, any_over_type,\n    --    binding_type, extract_fixed_length_iterable_element_types, infer_complete_scope_types,\n    --    infer_scope_types, is_discarded_dict_key_assignment, todo_type,\n    -+    binding_type, infer_complete_scope_types, infer_scope_types, is_discarded_dict_key_assignment,\n    -+    todo_type,\n    +     SubclassOfType, Type, TypeAliasType, TypeAndQualifiers, TypeContext, TypeQualifiers,\n    +     TypeVarBoundOrConstraints, TypeVarKind, TypeVarVariance, TypingModule, UnionAccumulator,\n    +     UnionBuilder, UnionType, any_over_type, binding_type,\n    +-    extract_fixed_length_iterable_element_types, infer_complete_scope_types, infer_scope_types,\n    +-    is_discarded_dict_key_assignment, todo_type,\n    ++    infer_complete_scope_types, infer_scope_types, is_discarded_dict_key_assignment, todo_type,\n      };\n      use crate::{AnalysisSettings, Db, DisplaySettings, FxIndexSet, FxOrderSet, SemanticModel};\n      use ty_python_core::ast_ids::PlaceUse;\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInfere\n              };\n      \n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n    -         };\n    -         let spec = sequence_from_literal_elements(\n    -             elts,\n    --            tuple_literal_needs_promotion(elts),\n    -+            literal_sequence_needs_promotion(elts),\n    -             &inferred_type,\n    -             &|expression, promote, known_length| {\n    -                 // Starred-expression inference has already reported iteration errors.\n    +             .into_iter()\n    +             .flat_map(|tuple| tuple.iter_element_types(db));\n    +         let has_starred = elts.iter().any(ast::Expr::is_starred_expr);\n    +-        let promote = tuple_literal_needs_promotion(elts);\n    ++        let promote = literal_sequence_needs_promotion(elts);\n    + \n    +         // Each expression supplies exactly one element of the final tuple, so use its\n    +         // type directly instead of looking it up again when constructing the tuple.\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: impl<'db, 'ast> TypeInferenceBuilder<'db, 'ast> {\n                  // TODO: `infer_comprehension_definition` reports a diagnostic if `iter_ty` isn't iterable\n                  //  but only if the target is a name. We should report a diagnostic here if the target isn't a name:\n```"
      },
      {
        "kind": "amendment",
        "status": "settled",
        "outcome": "posted",
        "head": "17b43235f2331dafc19ed3e53e3419ae95127228",
        "baseHead": "6f413cc6e6675225ce6f30e3e49c82f3929644fd",
        "url": "https://github.com/tamird/ruff/commit/17b43235f2331dafc19ed3e53e3419ae95127228",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30848",
        "title": "Delivered import-format repair",
        "summary": "Two-line import wrapping only; exact-file rustfmt and ty_format passed. No new exact-head approval is claimed.",
        "body": "Delivered the import wrapping correction after the mechanical rebase. Runtime behavior is unchanged.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 cd6d657fcae14939781847ae3f12d7d66784ae34^! 17b43235f2331dafc19ed3e53e3419ae95127228^!\n```\n\n```diff\n1:  cd6d657fca ! 1:  17b43235f2 [ty] Preserve literals in loop unpacking\n    @@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::typevar:\n      use crate::types::visitor::any_over_type_expanding_aliases;\n      use crate::types::{\n     @@ crates/ty_python_semantic/src/types/infer/builder.rs: use crate::types::{\n    +     ProgramEnvironment, PropertyDeprecations, SentinelInstance, Signature, SpecialFormType,\n          SubclassOfType, Type, TypeAliasType, TypeAndQualifiers, TypeContext, TypeQualifiers,\n          TypeVarBoundOrConstraints, TypeVarKind, TypeVarVariance, TypingModule, UnionAccumulator,\n    -     UnionBuilder, UnionType, any_over_type, binding_type,\n    +-    UnionBuilder, UnionType, any_over_type, binding_type,\n     -    extract_fixed_length_iterable_element_types, infer_complete_scope_types, infer_scope_types,\n     -    is_discarded_dict_key_assignment, todo_type,\n    -+    infer_complete_scope_types, infer_scope_types, is_discarded_dict_key_assignment, todo_type,\n    ++    UnionBuilder, UnionType, any_over_type, binding_type, infer_complete_scope_types,\n    ++    infer_scope_types, is_discarded_dict_key_assignment, todo_type,\n      };\n      use crate::{AnalysisSettings, Db, DisplaySettings, FxIndexSet, FxOrderSet, SemanticModel};\n      use ty_python_core::ast_ids::PlaceUse;\n```"
      },
      {
        "kind": "amendment",
        "status": "approved",
        "head": "12ba8f452d3563f55e2bf208042d0653b8a343e3",
        "baseHead": "17b43235f2331dafc19ed3e53e3419ae95127228",
        "url": "https://github.com/tamird/ruff/commit/12ba8f452d3563f55e2bf208042d0653b8a343e3",
        "title": "Update #30848 with the measured union-cache repair?",
        "summary": "Tamir approved exact 12ba8f452d; the live PR now publishes this measured union-cache repair.",
        "body": "PR #30848 still publishes 17b43235. The reported inherited_method_union_256 slowdown reproduces on matched actual CI trees: 37.77→40.83 ms (+8.1% wall time). The cause was isolated independently of literal promotion.\n\nThis amendment adds seven lines and replaces one: wide unions with no aliases share the ordinary cached result, while nested and recursive aliases keep the existing handling.\n\nIn matched old-PR→amendment RBE ABBA runs (30 samples per phase), inherited_method_union_256 changed from 50.87→46.79 ms (−8.0%), generic_union_type_form_256 improved 4.9%, and recursive_typed_dict_union_assignability changed from 68.56→69.27 ms (+1.0%). These are three measured workloads, not a general speedup claim. [Matched measurements](https://app.buildbuddy.io/invocation/1e587bd8-ab02-46a8-82da-d8c729771881).\n\nA direct same-worker ABBA comparison of actual upstream base 8af2925 against the merge with this amendment measured 38.034→37.999 ms (−0.09%) on inherited_method_union_256, with 30 samples per phase. The earlier slowdown is absent in this workload; this is not a general performance claim. [Direct upstream comparison](https://app.buildbuddy.io/invocation/d7b8a74f-e8cc-4126-ae7c-e864513b8ff9).\n\nSemantic and IDE unit suites, Markdown tests and strict Clippy pass. [Native qualification](https://app.buildbuddy.io/invocation/d40ffae5-5739-427a-b16e-41f44dea397b) · [Canonical hooks and rustfmt](https://app.buildbuddy.io/invocation/33c8e620-ca97-4f90-a71c-4e42c1bfa2d2). Public CI has not run on this fork-only candidate.\n\nApprove updating #30848 to exact 12ba8f452d? The live PR has not changed.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 17b43235f2331dafc19ed3e53e3419ae95127228^! 12ba8f452d3563f55e2bf208042d0653b8a343e3^!\n```\n\n```diff\n1:  17b43235f2 ! 1:  12ba8f452d [ty] Preserve literals in loop unpacking\n    @@ Commit message\n         types. Keep ordinary iteration results and errors instead of discarding\n         variable-length results and iterating again.\n     \n    +    Collection inference and loop inference can construct the same wide\n    +    union. If the element types contain no aliases, reuse the ordinary union\n    +    normalization for both. Check type arguments as well. An alias inside a\n    +    generic type can affect whether ty combines two union members.\n    +\n      ## crates/ty_python_semantic/resources/mdtest/unpacking.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/unpacking.md: for a, b in ((1, 2), (3, 4)):\n          reveal_type(b)  # revealed: Literal[2, 4]\n    @@ crates/ty_python_semantic/src/types/iteration.rs: impl<'db> Type<'db> {\n              db: &'db dyn Db,\n              env: &ProgramEnvironment<'db>,\n     \n    + ## crates/ty_python_semantic/src/types/set_theoretic.rs ##\n    +@@ crates/ty_python_semantic/src/types/set_theoretic.rs: impl<'db> UnionType<'db> {\n    +                 && matches!(elements.peek(), Some(Type::Union(union)) if union.elements(db).len() >= WIDE_UNION))\n    +         {\n    +             let elements = elements.collect::<Box<[_]>>();\n    ++            // A wide union can reuse ordinary normalization when none of its members\n    ++            // contain aliases, including aliases nested in type arguments.\n    ++            let unpack_aliases = min >= WIDE_UNION\n    ++                && !elements\n    ++                    .iter()\n    ++                    .any(|&ty| visitor::any_over_type(db, env, ty, false, Type::is_alias_like));\n    +             return OrderedUnionInput::new(\n    +                 db,\n    +                 env.program(db),\n    +                 elements,\n    +-                false,\n    ++                unpack_aliases,\n    +                 RecursivelyDefined::No,\n    +             )\n    +             .normalize(db);\n    +\n      ## crates/ty_python_semantic/src/types/unpacker.rs ##\n     @@ crates/ty_python_semantic/src/types/unpacker.rs: use ruff_python_ast::{self as ast, AnyNodeRef};\n      use ruff_text_size::Ranged;\n```\n\nDeveloped with Codex assistance.",
        "outcome": "approved"
      },
      {
        "kind": "amendment",
        "status": "settled",
        "head": "12ba8f452d3563f55e2bf208042d0653b8a343e3",
        "baseHead": "6f413cc6e6675225ce6f30e3e49c82f3929644fd",
        "url": "https://github.com/tamird/ruff/commit/12ba8f452d3563f55e2bf208042d0653b8a343e3",
        "title": "Delivered the approved measured union-cache repair",
        "summary": "Published approved exact 12ba8f452d on #30848; the complete reviewed range-diff and benchmark evidence remain in this record. Delivery traces back to the original approved 6f contribution; the separate exact 12ba approval and 17b→12ba comparison remain preserved.",
        "body": "PR #30848 still publishes 17b43235. The reported inherited_method_union_256 slowdown reproduces on matched actual CI trees: 37.77→40.83 ms (+8.1% wall time). The cause was isolated independently of literal promotion.\n\nThis amendment adds seven lines and replaces one: wide unions with no aliases share the ordinary cached result, while nested and recursive aliases keep the existing handling.\n\nIn matched old-PR→amendment RBE ABBA runs (30 samples per phase), inherited_method_union_256 changed from 50.87→46.79 ms (−8.0%), generic_union_type_form_256 improved 4.9%, and recursive_typed_dict_union_assignability changed from 68.56→69.27 ms (+1.0%). These are three measured workloads, not a general speedup claim. [Matched measurements](https://app.buildbuddy.io/invocation/1e587bd8-ab02-46a8-82da-d8c729771881).\n\nA direct same-worker ABBA comparison of actual upstream base 8af2925 against the merge with this amendment measured 38.034→37.999 ms (−0.09%) on inherited_method_union_256, with 30 samples per phase. The earlier slowdown is absent in this workload; this is not a general performance claim. [Direct upstream comparison](https://app.buildbuddy.io/invocation/d7b8a74f-e8cc-4126-ae7c-e864513b8ff9).\n\nSemantic and IDE unit suites, Markdown tests and strict Clippy pass. [Native qualification](https://app.buildbuddy.io/invocation/d40ffae5-5739-427a-b16e-41f44dea397b) · [Canonical hooks and rustfmt](https://app.buildbuddy.io/invocation/33c8e620-ca97-4f90-a71c-4e42c1bfa2d2). Public CI has not run on this fork-only candidate.\n\nApprove updating #30848 to exact 12ba8f452d? The live PR has not changed.\n\n```sh\ngit range-diff --no-color --no-dual-color --creation-factor=999 17b43235f2331dafc19ed3e53e3419ae95127228^! 12ba8f452d3563f55e2bf208042d0653b8a343e3^!\n```\n\n```diff\n1:  17b43235f2 ! 1:  12ba8f452d [ty] Preserve literals in loop unpacking\n    @@ Commit message\n         types. Keep ordinary iteration results and errors instead of discarding\n         variable-length results and iterating again.\n     \n    +    Collection inference and loop inference can construct the same wide\n    +    union. If the element types contain no aliases, reuse the ordinary union\n    +    normalization for both. Check type arguments as well. An alias inside a\n    +    generic type can affect whether ty combines two union members.\n    +\n      ## crates/ty_python_semantic/resources/mdtest/unpacking.md ##\n     @@ crates/ty_python_semantic/resources/mdtest/unpacking.md: for a, b in ((1, 2), (3, 4)):\n          reveal_type(b)  # revealed: Literal[2, 4]\n    @@ crates/ty_python_semantic/src/types/iteration.rs: impl<'db> Type<'db> {\n              db: &'db dyn Db,\n              env: &ProgramEnvironment<'db>,\n     \n    + ## crates/ty_python_semantic/src/types/set_theoretic.rs ##\n    +@@ crates/ty_python_semantic/src/types/set_theoretic.rs: impl<'db> UnionType<'db> {\n    +                 && matches!(elements.peek(), Some(Type::Union(union)) if union.elements(db).len() >= WIDE_UNION))\n    +         {\n    +             let elements = elements.collect::<Box<[_]>>();\n    ++            // A wide union can reuse ordinary normalization when none of its members\n    ++            // contain aliases, including aliases nested in type arguments.\n    ++            let unpack_aliases = min >= WIDE_UNION\n    ++                && !elements\n    ++                    .iter()\n    ++                    .any(|&ty| visitor::any_over_type(db, env, ty, false, Type::is_alias_like));\n    +             return OrderedUnionInput::new(\n    +                 db,\n    +                 env.program(db),\n    +                 elements,\n    +-                false,\n    ++                unpack_aliases,\n    +                 RecursivelyDefined::No,\n    +             )\n    +             .normalize(db);\n    +\n      ## crates/ty_python_semantic/src/types/unpacker.rs ##\n     @@ crates/ty_python_semantic/src/types/unpacker.rs: use ruff_python_ast::{self as ast, AnyNodeRef};\n      use ruff_text_size::Ranged;\n```\n\nDeveloped with Codex assistance.",
        "outcome": "posted",
        "postedURL": "https://github.com/astral-sh/ruff/pull/30848"
      }
    ],
    "nextAction": "Monitor current-head CI and maintainer feedback after delivery of the approved union-cache repair."
  },
  {
    "id": "related-upstream-29027",
    "title": "Add existential quantification nodes",
    "number": 29027,
    "state": "Related upstream work",
    "author": "dcreager",
    "summary": "Overlaps the fork's existential binders, freshening and signed proofs. Compare source and runtime behavior before extracting another binder implementation."
  },
  {
    "id": "related-upstream-27665",
    "title": "Collect type context from function calls during full-scope bidirectional inference",
    "number": 27665,
    "state": "Related upstream work",
    "author": "ibraheemdev",
    "summary": "Existing collection-context implementation overlaps the fork: identity-specialized collection calls, sibling constraints, original overload filtering and protection against self-feedback. Reconcile later refinements with this PR before proposing additions."
  },
  {
    "id": "related-upstream-29553",
    "title": "Stabilize lambda inference with finite signatures",
    "number": 29553,
    "state": "Related upstream work",
    "author": "charliermarsh",
    "summary": "Stabilizes lambda identity and signature inference. Compare this work before extracting contextual lambda and callback changes; source overlap is still being reviewed."
  },
  {
    "id": "related-upstream-29681",
    "title": "Respect declared dictionary value types when narrowing keys",
    "number": 29681,
    "state": "Related upstream work",
    "author": "charliermarsh",
    "summary": "Preserves declared dictionary value types using annotated-assignment rules. Related to observation policy; it does not establish that the fork's snapshot and transfer implementation is already upstream."
  },
  {
    "id": "related-upstream-23937",
    "title": "Support narrowing with aliased conditional expressions",
    "number": 23937,
    "state": "Related upstream work",
    "author": "mtshiba",
    "summary": "Handles cross-scope and chained condition aliases through structural places and reassignment snapshots. Reconcile with the fork's saved member, key and call histories; these implementations are not equivalent."
  },
  {
    "id": "related-upstream-27661",
    "title": "Resolve deferred references from current and future bindings",
    "number": 27661,
    "state": "Related upstream work",
    "author": "carljm",
    "summary": "Resolves deferred annotations from current and future bindings. Compare with host source/stub and foreign annotation changes before proposing overlapping lookup work."
  },
  {
    "id": "related-upstream-29555",
    "title": "Experiment with generic FunctionType inference",
    "number": 29555,
    "state": "Related upstream work",
    "author": "carljm",
    "summary": "Experiments with generic FunctionType and MethodType. Compare the callable representation and ParamSpec requirements before extracting related function and method changes."
  },
  {
    "id": "local-keyword-dicts",
    "title": "Local keyword dictionaries",
    "number": 29138,
    "state": "In upstream review",
    "author": "zsol"
  },
  {
    "id": "conditional-keyword-dicts",
    "title": "Conditional keyword dictionaries",
    "number": 29141,
    "state": "In upstream review",
    "author": "zsol"
  },
  {
    "id": "nested-access-design",
    "title": "Alternative semantic-index design",
    "number": 29186,
    "state": "Related upstream design",
    "author": "upstream"
  },
  {
    "id": "dictionary-completions",
    "title": "Dictionary-key completions",
    "number": 28820,
    "state": "Merged",
    "author": "zsol",
    "source": "3cd0176407",
    "merge": "6cddbe8ee3"
  },
  {
    "id": "literal-call-unpacking",
    "title": "Literal call unpacking",
    "number": 28821,
    "state": "Merged",
    "author": "zsol",
    "source": "26e5603efa",
    "merge": "da9e37289d"
  },
  {
    "id": "empty-collection-peers",
    "title": "Empty collection peers",
    "number": 29131,
    "state": "Merged",
    "author": "zsol",
    "source": "7914a959af",
    "merge": "5d16eb00e9"
  },
  {
    "id": "final-receivers",
    "title": "Composite Final restrictions",
    "number": 29135,
    "state": "Merged",
    "author": "zsol",
    "source": "cf8a56c1a9",
    "merge": "73e6c488b6"
  },
  {
    "id": "closed-dict-defaults",
    "title": "Absent closed-TypedDict get defaults",
    "number": 29136,
    "state": "Merged",
    "author": "zsol",
    "source": "773bc39f51",
    "merge": "97aa1f69d8"
  }
];

// Reconciled against user-authored Bazel typing issues; successful API read, not fresh repros.
export const bazelFeedbackObservedAt = "2026-11-21T01:08:20Z";
export const bazelFeedback = [
  {
    "number": 32381,
    "title": "Express a hashability bound on a generic type parameter",
    "summary": "RC4 and rolling 11 reject the bounded generic at its colon; an unbounded generic also reports T undefined under combined native checking. Runtime dictionary keys remain a separate hashability check.",
    "state": "open",
    "updatedAt": "2026-11-05T02:48:57Z",
    "nextAction": "Keep bound syntax/type-parameter binding separate from runtime hashability.",
    "retest": {
      "label": "RC4/rolling generic-parameter and runtime-key controls",
      "summary": "Both releases reject uniq[T: Hashable] at the colon with expected comma, and even uniq[T](xs:list[T])->list[T] reports T undefined under combined native checking. With an unannotated implementation, integer and (1,) keys succeed; ([1],) reaches dictionary construction and fails on its unhashable list.",
      "url": "https://app.buildbuddy.io/invocation/9ef99c2f-e683-4c0b-80c0-4733dbff5a3d"
    },
    "evidence": [
      {
        "label": "Unbounded generic binding controls",
        "url": "https://app.buildbuddy.io/invocation/72ab5c2f-4a11-4a9f-a3c3-ba9d3fd8849a"
      },
      {
        "label": "Real integer/tuple/list dictionary-key behavior",
        "url": "https://app.buildbuddy.io/invocation/42090972-00df-4ee3-818d-63d77bb2db7b"
      }
    ]
  },
  {
    "number": 32379,
    "title": "Describe predicates that narrow a caller’s argument type",
    "summary": "Released Skylib predicates and inline type guards fail the same native static return checks on RC4/rolling 11; dynamic branches and already-narrow typed controls work. Sty 680 with #641 annotations narrows correctly.",
    "state": "open",
    "updatedAt": "2026-11-03T22:10:37Z",
    "nextAction": "Retain exported-predicate/inline-guard controls; distinguish native narrowing from Sty with the proposed Skylib annotations.",
    "retest": {
      "label": "Native exported predicates, inline guards and dynamic controls",
      "summary": "Actual Skylib 1.8.2 exports and inline type(x) guards both fail identical static checks for str|int and list[str]|int on RC4 and 11 prerelease. Dynamic-only execution handles both branches; already-narrow typed controls pass. Sty 680 with #641 annotations accepts the valid cases and emits exactly one JSON diagnostic for list[int] returned as list[str]. Its wrapper expected line 19; recorded source and diagnostic confirm line 18, so that receipt is CLI diagnostic evidence rather than a passing wrapper.",
      "url": "https://app.buildbuddy.io/invocation/0b9b74cc-da3c-4e87-a48b-99dd679fd709"
    },
    "evidence": [
      {
        "label": "Sty CLI diagnostic evidence; wrapper line assertion mismatched",
        "url": "https://app.buildbuddy.io/invocation/ef8d3ba1-74f1-4577-a598-4b51d8477366"
      }
    ]
  },
  {
    "number": 32377,
    "title": "Reference a provider type without introducing a load cycle",
    "summary": "The Skylib example is resolved by ordinary acyclic loads: DirectoryInfo is already defined in providers.bzl; its constructor passes a plain struct into the helpers. Moving helper implementations alongside the provider preserves the public provider and constructor load paths.",
    "state": "open",
    "updatedAt": "2026-11-13T19:25:41Z",
    "nextAction": "Review the exact correction before any public posting. The issue remains open; no closure is proposed.",
    "retest": {
      "label": "Qualified acyclic rewrite: all 12 directory/glob/subdirectory tests pass",
      "summary": "The qualified rewrite keeps DirectoryInfo and create_directory_info at their original public load path while relocating the helper implementations. All 12 native directory, glob and subdirectory tests pass. This corrects the reported Skylib example; it does not establish a remaining language limitation.",
      "url": "https://app.buildbuddy.io/invocation/a8eef767-3505-4739-939a-bb6b2e47d094"
    },
    "evidence": [
      {
        "label": "Immutable provider and constructor implementation",
        "url": "https://github.com/bazelbuild/bazel-skylib/blob/bce8d7f8de2e48033e771f9ccdd721edf9df84e8/rules/directory/providers.bzl#L17-L37"
      },
      {
        "label": "Documented public constructor and load path",
        "url": "https://github.com/bazelbuild/bazel-skylib/blob/bce8d7f8de2e48033e771f9ccdd721edf9df84e8/docs/directory_providers_doc.md#L32-L39"
      }
    ],
    "contributorReview": {
      "kind": "reply",
      "status": "pending",
      "url": "https://github.com/bazelbuild/bazel/issues/32377#issuecomment-6862751258",
      "title": "Post the verified Skylib load-cycle correction?",
      "summary": "Acknowledge the provider/helper misunderstanding and the qualified acyclic rewrite, with all 12 native tests passing. Approves only the exact reply; no comment or issue closure has occurred.",
      "body": "I checked Skylib again. `DirectoryInfo` is already defined in `providers.bzl`. Its constructor passes a plain `struct` to the path and glob helpers before building the provider, so I was wrong about the helpers needing a `DirectoryInfo` parameter. The directory entries they return can be `DirectoryInfo` instances.\n\nI tried moving the helper implementations alongside the provider and keeping both `DirectoryInfo` and `create_directory_info` at their original load path. All 12 directory, glob, and subdirectory tests passed. That resolves the Skylib example with ordinary acyclic loads. Thanks for pointing this out.\n\nCodex for Tamir."
    }
  },
  {
    "number": 32370,
    "title": "Describe the fields a helper reads from a host object",
    "summary": "Whole Ctx values fail native structural checks; projecting ctx.file works statically on both releases and dynamically on 11. Real bazel_module values likewise fail while an explicit field projection runs.",
    "state": "open",
    "updatedAt": "2026-11-03T15:20:19Z",
    "nextAction": "Keep whole-value classification and explicit field projections separate; preserve structural consumers.",
    "retest": {
      "label": "Ctx versus its file projection on RC4/11",
      "summary": "Both releases reject whole Ctx statically and dynamically. Passing ctx.file checks statically on both and runs on 11; wrong tool:string is rejected dynamically. RC4 dynamic positive remains inconclusive because its built-in transition fails or an empty transition reaches a resolveTypeSyntax crash. Both releases reject a real bazel_module despite matching fields; projecting its real is_root and tags.marker into a struct runs, and a wrong string is_root is rejected.",
      "url": "https://app.buildbuddy.io/invocation/6324f923-ac3d-467b-bdfa-4e559ac39b59"
    },
    "evidence": [
      {
        "label": "RC4 transition/crash controls; not a dynamic-positive pass",
        "url": "https://app.buildbuddy.io/invocation/9f02572c-2985-4c29-9901-f78441cfd2b3"
      },
      {
        "label": "Real bazel_module versus structural projection controls",
        "url": "https://app.buildbuddy.io/invocation/ae9f9140-da97-4b6e-9774-04d8745d4648"
      }
    ]
  },
  {
    "number": 32369,
    "title": "Type-check ctx.attr against the attributes declared on a rule",
    "summary": "The native checker accepts assigning attr.bool() to str and reading misspelled ctx.attr fields. Infer callback context from the declaration instead of repeating its schema.",
    "state": "open",
    "updatedAt": "2026-11-03T15:09:45Z",
    "nextAction": "Track Bazel\u2019s rule-implementation typing on #32369.",
    "retest": {
      "label": "Native queries on Bazel 10 RC and 11 rolling",
      "summary": "Both 10.0.0rc4 and 11.0.0-pre.20261117.1 accept the Boolean attribute assigned to str and the misspelled attribute. Both reject a literal True in the same assignment and accept a string.",
      "url": "https://app.buildbuddy.io/invocation/dc8da7e2-8634-448c-bcbb-726ec58fc119"
    }
  },
  {
    "number": 32343,
    "title": "Type forwarded keyword arguments in Starlark macros",
    "summary": "Ordinary **kwargs wrappers hide required-argument and value-type errors. sty prototypes Unpack[KeywordArgs[callee]]; symbolic macro inherit_attrs is a different mechanism.",
    "state": "open",
    "updatedAt": "2026-11-02T19:00:52Z",
    "nextAction": "Track the forwarded-keyword design discussion on #32343.",
    "retest": {
      "label": "Native queries on Bazel 10 RC and 11 rolling",
      "summary": "Both 10.0.0rc4 and 11.0.0-pre.20261117.1 reject list[int] and a missing required argument on the direct call. Both accept the same errors through the wrapper and accept the valid wrapped call.",
      "url": "https://app.buildbuddy.io/invocation/dc8da7e2-8634-448c-bcbb-726ec58fc119"
    }
  },
  {
    "number": 32311,
    "title": "Expose an annotation type for repository paths",
    "summary": "Both official versions leave repository path annotation names unavailable.",
    "state": "open",
    "updatedAt": "2026-10-31T11:32:36Z",
    "nextAction": "Track annotation identity for the value returned by repository_ctx.path().",
    "retest": {
      "label": "Official RC4 and 11 prerelease annotation controls",
      "summary": "Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1 both reject path and Path as undefined annotation names.",
      "url": "https://app.buildbuddy.io/invocation/a65bd5b4-7f95-4c9f-836b-8bbba069f04b"
    }
  },
  {
    "number": 32207,
    "title": "Allow Starlark provider declarations to specify field types",
    "summary": "Both native versions load a function declared -> int that returns a string through a provider field. The literal str negative is rejected.",
    "state": "open",
    "updatedAt": "2026-10-28T18:14:45Z",
    "nextAction": "Check provider identity and field contracts across load boundaries, retaining the field-return and literal-return controls.",
    "retest": {
      "label": "Official RC4 and 11 prerelease annotation controls",
      "summary": "The two-version run loads a function declared -> int whose provider field returns a string, while rejecting the literal str negative. Separate cross-module probes reject wrong-provider and wrong-value calls dynamically but accept both statically, including with typed exports.",
      "url": "https://app.buildbuddy.io/invocation/a65bd5b4-7f95-4c9f-836b-8bbba069f04b"
    },
    "evidence": [
      {
        "label": "Cross-module wrong provider/value: dynamic versus static checks",
        "url": "https://app.buildbuddy.io/invocation/dbd82413-6be0-4efe-893d-f86a67843036"
      },
      {
        "label": "Typed exports retain the static-checking gap",
        "url": "https://app.buildbuddy.io/invocation/18db202e-9d6e-4e58-8c04-9855b23785f7"
      }
    ]
  },
  {
    "number": 32104,
    "title": "Annotate parameters with finite sets of strings",
    "summary": "platforms_contrib accepts x86-64 levels v1–v4, but native annotations cannot express Literal strings and reject v5 statically.",
    "state": "open",
    "updatedAt": "2026-10-26T15:05:37Z",
    "nextAction": "Track finite string types on #32104.",
    "retest": {
      "label": "Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1",
      "summary": "Both versions report that Literal is undefined for the valid v2 and invalid v5 calls alike. With str, both values pass and an integer fails.",
      "url": "https://app.buildbuddy.io/invocation/633d387b-6548-4289-b2db-1fb351c92cf2"
    }
  },
  {
    "number": 32086,
    "title": "Allow AnalysisTestResultInfo as an annotation type",
    "summary": "AnalysisTestResultInfo annotation support differs between the two verified Bazel versions: the original reproduction succeeds on 11.0.0-pre.20261117.1 and still fails on 10.0.0rc4.",
    "state": "open",
    "updatedAt": "2026-11-02T22:51:48Z",
    "nextAction": "Track released Bazel support for the behavior verified on the 11 prerelease.",
    "retest": {
      "label": "Exact original reproduction and bad-return control on two Bazel versions",
      "summary": "On Bazel 11.0.0-pre.20261117.1 the original annotation succeeds and an incorrect return is rejected. Bazel 10.0.0rc4 retains the original symbol diagnostic.",
      "url": "https://app.buildbuddy.io/invocation/639689ed-4cc4-4561-b1cd-7ccf3c66db3b"
    }
  },
  {
    "number": 32085,
    "title": "Expose the type of a rule’s provider values",
    "summary": "list[struct] admits ctx.outputs although analysis rejects it as a provider. Provider constructors and provider instances need distinct contracts.",
    "state": "open",
    "updatedAt": "2026-10-25T22:15:49Z",
    "nextAction": "Track provider-instance return types on #32085.",
    "retest": {
      "label": "Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1",
      "summary": "Both versions accept [ctx.outputs] in static checking and reject it during rule analysis. Returning [DefaultInfo()] passes both checks.",
      "url": "https://app.buildbuddy.io/invocation/633d387b-6548-4289-b2db-1fb351c92cf2"
    }
  },
  {
    "number": 32059,
    "title": "Accept iterable OutputGroupInfo values as Collection",
    "summary": "Maintainer points to open Gerrit 389330 (patch 33d2970b): OutputGroupInfo becomes Iterable[str], not Collection. Its native test accepts Iterable[str] and rejects Iterable[int]. Consumers that only iterate can use Iterable once available; the old Collection call remains rejected.",
    "state": "open",
    "updatedAt": "2026-10-25T16:00:36Z",
    "nextAction": "After Gerrit 389330 lands, retest Iterable[str] and the negative Iterable[int] case. Align Sty’s public annotation availability, completion and .bzl/.bzli fixtures with supported Bazel behavior, retaining iteration-as-str and native length/index/membership coverage.",
    "retest": {
      "label": "Native OutputGroupInfo controls on Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1",
      "summary": "Both versions accept native visibility use and a loop, reject the Collection call, accept the tuple control and lack Iterable. The spec permits application-defined structures; supporting the required Collection operations does not force the host to classify every such structure as Collection. Gerrit 389330 proposes Iterable[str] for OutputGroupInfo, with positive Iterable[str] and negative Iterable[int] cases. Sty currently excludes Iterable from TYPING_ANNOTATIONS and intentionally diagnoses it as unresolved in .bzl/.bzli fixtures; its OutputGroupInfo fixture already iterates str and rejects Collection[File].",
      "url": "https://app.buildbuddy.io/invocation/1d47e08f-eb3e-429e-88b3-29415a58151b"
    },
    "evidence": [
      {
        "label": "Maintainer follow-up links the open Iterable change",
        "url": "https://github.com/bazelbuild/bazel/issues/32059#issuecomment-7357631642"
      },
      {
        "label": "Open proposal: OutputGroupInfo as Iterable[str]",
        "url": "https://bazel-review.googlesource.com/c/bazel/+/389330"
      },
      {
        "label": "Language specification: collection types and application-defined structures",
        "url": "https://github.com/bazelbuild/starlark/blob/master/spec.md#collection-types"
      },
      {
        "label": "Sty public annotation availability",
        "url": "https://github.com/tamird/sty/blob/c6a7483252700f0596315a59f2358098f31cb0de/crates/starpls_ide/src/ty/native.rs#L76"
      },
      {
        "label": "Existing .bzl/.bzli unavailable-Iterable controls",
        "url": "https://github.com/tamird/sty/blob/c6a7483252700f0596315a59f2358098f31cb0de/crates/starpls_ide/src/ty/native.rs#L3728"
      },
      {
        "label": "Existing OutputGroupInfo iteration, Collection and native-operation checks",
        "url": "https://github.com/tamird/sty/blob/c6a7483252700f0596315a59f2358098f31cb0de/crates/starpls_ide/src/ty/native.rs#L8805"
      }
    ]
  },
  {
    "number": 32044,
    "title": "Support recursive type aliases",
    "summary": "A recursive Json alias cannot resolve its own list/dictionary references in the native checker.",
    "state": "open",
    "updatedAt": "2026-10-23T21:48:58Z",
    "nextAction": "Track recursive alias resolution on #32044.",
    "retest": {
      "label": "Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1",
      "summary": "Both versions reject Json at both recursive references. The corresponding nonrecursive alias loads successfully.",
      "url": "https://app.buildbuddy.io/invocation/633d387b-6548-4289-b2db-1fb351c92cf2"
    }
  },
  {
    "number": 32024,
    "title": "Accept real Target values in dynamic type checking",
    "summary": "Real configured and source-file targets report Target, while complete field clones report struct; dynamic argument checking rejects each real/copy pair identically.",
    "state": "open",
    "updatedAt": "2026-10-23T14:39:45Z",
    "nextAction": "Evaluate the Structure/getStarlarkType boundary while preserving structural consumers.",
    "retest": {
      "label": "Master actual Target values versus complete field clones",
      "summary": "On master a5d5d42, type(dep) is Target for both real dependency kinds and type(copy) is struct after cloning every dir(dep) field. Dynamic checking gives byte-identical rejection for each real/copy pair. Target annotations wrap TransitiveInfoCollectionApi, while ConfiguredTarget extends Structure; its inherited getStarlarkType supplies a field map before the nominal fallback.",
      "url": "https://app.buildbuddy.io/invocation/8d8bd8d5-f87c-4705-9fb4-ffe050fc3fa2"
    },
    "evidence": [
      {
        "label": "Real dependencies pass with dynamic checking disabled",
        "url": "https://app.buildbuddy.io/invocation/e24240a9-e3e5-48c2-ad29-e7f1414e7a10"
      },
      {
        "label": "RC4 real-Target failures with an empty exec transition",
        "url": "https://app.buildbuddy.io/invocation/ec6c035b-d4aa-446c-beac-fabfabdb84af"
      },
      {
        "label": "Official 11 prerelease: real Target dependencies and bad-string control",
        "url": "https://app.buildbuddy.io/invocation/fdd269f9-dad1-4f3c-b305-264227c06f44"
      },
      {
        "label": "Target annotation owner",
        "url": "https://github.com/bazelbuild/bazel/blob/a5d5d42a53d665a7b582d6360191c9b4f01e699e/src/main/java/com/google/devtools/build/lib/analysis/starlark/StarlarkGlobalsImpl.java#L130"
      },
      {
        "label": "ConfiguredTarget extends Structure",
        "url": "https://github.com/bazelbuild/bazel/blob/a5d5d42a53d665a7b582d6360191c9b4f01e699e/src/main/java/com/google/devtools/build/lib/analysis/ConfiguredTarget.java#L43"
      },
      {
        "label": "Structure field-map type before nominal fallback",
        "url": "https://github.com/bazelbuild/bazel/blob/a5d5d42a53d665a7b582d6360191c9b4f01e699e/src/main/java/net/starlark/java/eval/Structure.java#L91-L104"
      }
    ]
  },
  {
    "number": 32022,
    "title": "Narrow optional lists after a None guard",
    "summary": "The optional-list guard still fails to narrow the list for a guarded loop in both retested versions.",
    "state": "open",
    "updatedAt": "2026-10-23T14:00:20Z",
    "nextAction": "Retain the guarded-loop reproduction for native narrowing work.",
    "retest": {
      "label": "Official RC4 and 11 prerelease annotation controls",
      "summary": "Official Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1 still treat the guarded optional list as nullable in the loop.",
      "url": "https://app.buildbuddy.io/invocation/a65bd5b4-7f95-4c9f-836b-8bbba069f04b"
    },
    "evidence": [
      {
        "label": "Earlier optional-list control",
        "url": "https://app.buildbuddy.io/invocation/4549ead0-7c3d-441e-98d9-2334aa8ba52a"
      }
    ]
  },
  {
    "number": 32021,
    "title": "Support depset element types in annotations",
    "summary": "Bare depset annotations work, but depset[str] remains rejected on both retested versions.",
    "state": "open",
    "updatedAt": "2026-10-23T14:00:13Z",
    "nextAction": "Track depset element parameterization separately from bare depset support.",
    "retest": {
      "label": "Official RC4 and 11 prerelease annotation controls",
      "summary": "Official Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1 both accept bare depset and reject depset[str].",
      "url": "https://app.buildbuddy.io/invocation/a65bd5b4-7f95-4c9f-836b-8bbba069f04b"
    }
  },
  {
    "number": 32020,
    "title": "Expose module and repository context annotation types",
    "summary": "Ctx works, while module/repository contexts and metadata annotation names remain unavailable on both retested versions.",
    "state": "open",
    "updatedAt": "2026-11-04T21:26:56Z",
    "nextAction": "Track supported names for repository/module contexts and metadata annotations.",
    "retest": {
      "label": "Official RC4 and 11 prerelease annotation controls",
      "summary": "Official Bazel 10.0.0rc4 and 11.0.0-pre.20261117.1 accept Ctx. Both lack module_ctx, repository_ctx, extension_metadata, repo_metadata and ModuleExtension.",
      "url": "https://app.buildbuddy.io/invocation/a65bd5b4-7f95-4c9f-836b-8bbba069f04b"
    }
  }
];

export const relatedChanges = [
  {
    "repo": "bazelbuild/bazel-skylib",
    "number": 643,
    "title": "Report duplicate Label conditions",
    "head": "c37db57d4f08817c1cabdb8cd8c9fc0a2cdd56d8",
    "state": "open",
    "summary": "Extracted from Skylib #641; runtime duplicate-label diagnostic fix.",
    "parent": [
      "bazelbuild/bazel-skylib",
      641
    ],
    "relation": "includes"
  },
  {
    "repo": "bazelbuild/bazel-skylib",
    "number": 647,
    "title": "Recommend execpath in run_binary",
    "head": "f64c8d9fa0898a9041ac6d1b996eca99f0a34ee5",
    "state": "open",
    "summary": "Buildifier documentation/parser compatibility; recorded inside Skylib #641.",
    "parent": [
      "bazelbuild/bazel-skylib",
      641
    ],
    "relation": "includes"
  },
  {
    "repo": "bazelbuild/bazel-skylib",
    "number": 644,
    "title": "Accept native tag inputs in build_test",
    "head": "dc432570bb651ab14df44e33db75877da55ec17e",
    "state": "open",
    "summary": "Separate runtime tags compatibility fix extracted from #641; not an established landing prerequisite."
  },
  {
    "repo": "bazelbuild/rules_cc",
    "number": 960,
    "title": "Use public Bazel Features compatibility flag",
    "head": "e64ff1bf4df7e8f8f728db44c35181d31247a57a",
    "state": "closed",
    "summary": "Closed without merging. Do not count the compatibility-proxy change as landed."
  },
  {
    "repo": "bazelbuild/rules_cc",
    "number": 967,
    "title": "Allow header-only Objective-C compilation artifacts",
    "head": "a39dcb143af056cc8eb0736ce39c933e3f7a38a2",
    "state": "open",
    "summary": "Runtime empty-source handling and actionable missing-factory error; related to rules_cc typing, not a proven blocker."
  }
];

export const languageWork = [
  {
    "repo": "bazelbuild/starlark",
    "number": 362,
    "title": "Specify Starlark annotation syntax",
    "state": "open",
    "summary": "Open language-spec proposal includes namespaced type names used by Buck2. Syntax only: it does not specify checking semantics. sty field-map, openness and record semantics remain extensions."
  },
  {
    "repo": "bazelbuild/starlark",
    "number": 318,
    "title": "Align Collection, Sequence and Iterable",
    "state": "merged",
    "summary": "Merged 2025-09-02. sty already follows Collection for iterables and Sequence for indexed/sliced containers. A landed specification does not prove every host implementation conforms."
  }
];

export const additionalProjects = [
  {
    "name": "Bazel netrc helpers",
    "repo": "bazelbuild/bazel",
    "number": 32042,
    "title": "Type empty netrc entries and auth patterns",
    "head": "0e0a4084463d41831a1b6d77e88b7a39d1272609",
    "draft": false,
    "summary": "Declare netrc entry/auth-pattern value types at their allocation boundaries.",
    "checks": "The mechanical rebase resolves the generated lockfile conflict. Bazel’s default-lockfile verifier passed remotely, including on master 1b7e3767.",
    "followup": "Native annotations would enable the whole-parser checker and encounter the optional-key narrowing gap in #32022. Current type-comment change does not require that bug to land first.",
    "nextAction": "Follow CI and maintainer review on the rebased head.",
    "settledReviews": [
      {
        "kind": "amendment",
        "status": "settled",
        "head": "0e0a4084463d41831a1b6d77e88b7a39d1272609",
        "baseHead": "0e050975ccf0a0c6964d6f75bc277929553b7888",
        "url": "https://github.com/tamird/bazel/commit/0e0a4084463d41831a1b6d77e88b7a39d1272609",
        "title": "Review regenerated Bazel test lockfile",
        "summary": "The mechanical rebase is published on #32042. The Starlark annotations are unchanged.",
        "body": "Bazel master changed the generated test lockfile. The rebased commit keeps both Starlark annotations and uses the digests emitted by the repository’s lockfile generator. [Remote lockfile verification](https://app.buildbuddy.io/invocation/8aebe42f-eb88-43e6-9eaf-01010c9d5d2f).\n\nCaptured with `git range-diff --no-color --no-dual-color --creation-factor=999 0e050975ccf0a0c6964d6f75bc277929553b7888^! 0e0a4084463d41831a1b6d77e88b7a39d1272609^!`.\n\n```diff\n1:  0e050975 ! 1:  0e0a4084 Type empty netrc entries and auth patterns\n    @@ src/test/tools/bzlmod/MODULE.bazel.lock\n        \"moduleExtensions\": {\n          \"@@rules_kotlin+//src/main/starlark/core/repositories:bzlmod_setup.bzl%rules_kotlin_extensions\": {\n            \"general\": {\n    --        \"bzlTransitiveDigest\": \"NQFIdq+YnfvjDoMTtaioZwbozGcB7rrpgG8sO/Zz30k=\",\n    -+        \"bzlTransitiveDigest\": \"CBolO2P5L7Ofqt9FhraKPpbSSChR+gmj6p/YOxjWETw=\",\n    +-        \"bzlTransitiveDigest\": \"6ME6/jGDagS39Ejq+9RGIUiKVWKi5JsB5f/WuN2b4gU=\",\n    ++        \"bzlTransitiveDigest\": \"MBLFxyNs7mQPCLrv7GDEeq9+GpM0cAmKgZS4nZD2/QM=\",\n              \"usagesDigest\": \"ZQiGVXrj8yl+WvAOGWZCipKxak7/2zZWT+1/qI4Ac4U=\",\n              \"recordedInputs\": [\n                \"REPO_MAPPING:rules_kotlin+,bazel_tools bazel_tools\"\n```",
        "outcome": "posted"
      }
    ],
    "dependencies": [
      [
        "Bazel None-narrowing feedback #32022",
        "https://github.com/bazelbuild/bazel/issues/32022"
      ]
    ]
  },
  {
    "name": "rules_java",
    "repo": "bazelbuild/rules_java",
    "number": 388,
    "title": "Construct java_common with explicit fields",
    "head": "ddd484a4dc5e46879bca1df691f6648fa274d63d",
    "draft": false,
    "summary": "Expose unconditional struct fields directly while preserving conditional-field values and evaluation order.",
    "checks": "PR reports a downstream sty check resolves provider key/callable signatures; provider-level current check receipts are not collected here.",
    "followup": "sty loses field types across the unannotated java_common factory. This is a support refactor, not a claim that all rules_java sources are type checked.",
    "nextAction": "Recheck factory inference before retaining the source refactor workaround.",
    "dependencies": []
  }
];

// Units are mechanisms to reconcile, not a claim that each historical commit remains needed.
const reviewedTyWork = [
  {
    "id": "ty-inplace-notimplemented",
    "title": "Fall back when an in-place operator returns NotImplemented",
    "state": "Submitted upstream",
    "summary": "Tamir approved exact 0af5b7f2e, submitted as Ruff #30898. The in-place NotImplemented correction preserves other return alternatives and uses existing ordinary/reflected dispatch.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Treat NotImplemented from in-place operations as binary fallback",
        "paths": [
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      },
      {
        "commit": "0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9",
        "detail": "Qualified independent in-place NotImplemented fallback on current upstream",
        "paths": [
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/resources/mdtest/assignment/augmented.md"
        ]
      }
    ],
    "nextAction": "Reconcile the fork with the outcome of upstream PR #30898 after review and merge.",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/infer/builder.rs#L5354"
      },
      {
        "label": "Approved standalone contribution",
        "url": "https://github.com/tamird/ruff/commit/0af5b7f2e02fa2efddd6b6ff0cc1e37af09142b9"
      },
      {
        "label": "Submitted upstream PR #30898",
        "url": "https://github.com/astral-sh/ruff/pull/30898"
      }
    ]
  },
  {
    "id": "ty-protocol-collection-context",
    "title": "Use nongeneric protocols as collection literal context",
    "state": "Python enhancement candidate",
    "summary": "Use compatible protocol members to infer collection elements, including nested TypedDict fields. A protocol need not declare a type parameter to supply useful context. Extraction and runtime qualification remain incomplete.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Use nongeneric protocol members as collection literal context",
        "paths": [
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      }
    ],
    "nextAction": "Compare with upstream #27665 before extracting; qualify aliases, unions, missing and extra fields, and incompatible index signatures.",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/infer/builder.rs#L7197"
      }
    ]
  },
  {
    "id": "ty-boolean-payload-tuples",
    "title": "Retain Boolean tags alongside tuple payloads",
    "state": "Paired Python failures reproduced; extraction remains open",
    "summary": "Upstream 559f2b762 reports two distinct errors: returning (flag,value) when the payload was set by the flag across a join, and reading an unpacked value after if flag. Fork 07a4f30 passes both. Both reject independent flags and reassigned payloads, and accept indexed if item[0] is True: return item[1].",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Retain tag/payload relationships when forming tuples from passive locals",
        "paths": [
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      }
    ],
    "nextAction": "Extract the producer-side relationship without broadening unrelated Boolean guards. Historical b1089416 changes the global Boolean guard inventory and relies on assumption-specific reachability absent from 559f; no qualified proposal yet.",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/infer/builder.rs#L8099"
      },
      {
        "label": "Current upstream:both correlation failures and negative/indexed controls",
        "url": "https://app.buildbuddy.io/invocation/5fb4ce1f-cf4c-4969-abb8-0c64ba122469"
      },
      {
        "label": "Fork:both correlations pass with the same controls",
        "url": "https://app.buildbuddy.io/invocation/7cd7ab44-811e-4f36-8eb8-b1a0ce75d68f"
      }
    ]
  },
  {
    "id": "ty-collection-use-inference",
    "title": "Reconcile collection-use inference with upstream #27665",
    "state": "Fork correction qualified; upstream extraction pending",
    "summary": "The published checker retains complete later contexts for empty dictionaries, lists and sets. Skylib root and Gazelle checks now pass. Thirty native cases and incremental query-order controls cover generic keys, aliases, conflicting consumers and invalid writes; current-upstream extraction and overlap review remain open.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Infer one tracked collection argument from sibling call constraints without self-feedback",
        "paths": [
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      }
    ],
    "nextAction": "Reduce the correction on current upstream and compare with ibraheemdev’s draft PR27665 at e344ca6974. Its four-file patch collects context from generic calls with one tracked collection argument; do not treat it as equivalent to selecting complete later invariant contexts. Preserve invalid writes, caller variables, conflicting consumers and query-order coverage before requesting Tamir review.",
    "evidence": [
      {
        "label": "Published collection correction",
        "url": "https://github.com/tamird/ruff/commit/7ee1132fd198c1b1de4971af746cf875c0a07e84"
      },
      {
        "label": "Thirty actual cases and stable repository hooks",
        "url": "https://app.buildbuddy.io/invocation/3254b6ac-fab4-40ea-9416-3e21728421fd"
      },
      {
        "label": "Experimental run: existing collection regressions restored; new context controls still fail",
        "url": "https://app.buildbuddy.io/invocation/4f07218d-8e09-4dfc-aef3-0cb1c7c1feca"
      },
      {
        "label": "Existing collection-context workstream #27665",
        "url": "https://github.com/astral-sh/ruff/pull/27665"
      },
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/infer/builder.rs#L10413"
      }
    ]
  },
  {
    "id": "ty-operator-context",
    "title": "Use expected types when inferring operator calls",
    "state": "Python operator-result fix qualified",
    "summary": "95199acf32 qualifies normal/reflected operator expected-result inference with a nested-call regression test. The exact native submission decision is recorded separately.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Contextual inference at the actual selected binary operator call",
        "paths": [
          "crates/ty_python_semantic/src/types/call.rs"
        ]
      }
    ],
    "nextAction": "Review the exact operator-result proposal; retain unrelated host dispatch requirements separately.",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/call.rs#L235"
      },
      {
        "label": "Qualified first operator-result proposal",
        "url": "https://github.com/tamird/ruff/commit/95199acf32af73312ceb6606f11b62b02b65cfec"
      }
    ]
  },
  {
    "id": "ty-constructor-class-arguments",
    "title": "Keep explicit constructor type arguments fixed",
    "state": "Explicit class-argument fix qualified; broader stages remain separate",
    "summary": "Published 5c41812e fixes re-inference of explicitly supplied constructor class variables. Aliases, defaulted __new__/__init__ and independent method-local parameters are checked. Omitted-stage and host requirements remain distinct.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Keep explicit constructor class arguments fixed",
        "paths": [
          "crates/ty_python_semantic/src/types/call/bind/constructor.rs"
        ]
      }
    ],
    "nextAction": "Keep omitted-stage and host-constructor work separate from the qualified explicit-class-argument submission.",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/call/bind/constructor.rs#L52"
      },
      {
        "label": "Qualified explicit class-argument fix",
        "url": "https://github.com/tamird/ruff/commit/5c41812e2a954664a3d2093330bc417bb1b3ee54"
      }
    ]
  },
  {
    "id": "ty-typed-dict-key-groups",
    "title": "Group TypedDict.get keys without losing literals",
    "state": "Concluded: integrated by backport",
    "summary": "Canonical Ruff pin 0f49c308 descends from 8d39f330dd, which backported the upstream filter, fixture and benchmark. Its grouping matches Ruff #30897, merged December 2 as d68383b0fd444f0be6e85db6b219934304bceedc. This item is integrated; no specific pin update or further fork reconciliation is needed.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Preserve precise get results for unions of equivalent literal keys",
        "paths": [
          "crates/ty_python_semantic/src/types/class/typed_dict.rs"
        ]
      },
      {
        "commit": "5d2628cbb2296f33d81828f6ce34a7140a36e5e4",
        "detail": "Qualified independent grouping of equivalent TypedDict.get keys",
        "paths": [
          "crates/ty_python_semantic/src/types/class/typed_dict.rs",
          "crates/ty_python_semantic/resources/mdtest/typed_dict.md"
        ]
      }
    ],
    "nextAction": "",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/class/typed_dict.rs#L391"
      },
      {
        "label": "Approved standalone contribution",
        "url": "https://github.com/tamird/ruff/commit/5d2628cbb2296f33d81828f6ce34a7140a36e5e4"
      },
      {
        "label": "Submitted upstream PR #30897",
        "url": "https://github.com/astral-sh/ruff/pull/30897"
      },
      {
        "label": "Landed upstream merge",
        "url": "https://github.com/astral-sh/ruff/commit/d68383b0fd444f0be6e85db6b219934304bceedc"
      },
      {
        "label": "Canonical pinned fork containing the backport",
        "url": "https://github.com/tamird/ruff/commit/0f49c308066462ef8d97c0f6d9146b8b5a4c4ec9"
      },
      {
        "label": "Integrated filter, fixture and benchmark backport",
        "url": "https://github.com/tamird/ruff/commit/8d39f330dd6871b3c96c1325ad7d41c00d77efad"
      },
      {
        "label": "All ten native Sty test targets",
        "url": "https://app.buildbuddy.io/invocation/0d8b5663-12be-43c1-bca5-b6f2ec88e6ac"
      },
      {
        "label": "All 148 cases on eight actual PR heads",
        "url": "https://app.buildbuddy.io/invocation/a98cee85-8b90-44c0-99ea-1919072d6f35"
      }
    ],
    "status": "concluded"
  },
  {
  "id": "ty-typed-dict-views",
  "title": "Derive TypedDict views from dictionary declarations",
  "state": "Verified Starlark host requirement",
  "summary": "Upstream and the pinned fork expect the same nine Python view types across open, closed and extra-item TypedDict schemas; no standalone Python fix is identified. A real Sty 2a68ef8 editor/loader probe imports a .bzli TypedDict and checks row.keys()[0], row.values()[0] and row.items()[0][0], with rejected integer assignments for all three. All 613 IDE tests pass in that probe.",
  "sources": [
    {
      "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
      "detail": "Derive TypedDict items/keys/values from configured dict declarations",
      "paths": [
        "crates/ty_python_semantic/src/types/class/typed_dict.rs"
      ]
    }
  ],
  "nextAction": "Preserve configured dictionary method signatures as a requirement for the eventual host interface. Reassess a Python proposal only if a distinct upstream failure is found.",
  "evidence": [
    {
      "label": "Reviewed implementation",
      "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/class/typed_dict.rs#L6"
    },
    {
      "label": "Real Sty view types and negative controls; 613 IDE tests",
      "url": "https://app.buildbuddy.io/invocation/e4e71bd7-1a7e-4e21-8100-86d35f4d03e9"
    },
    {
      "label": "Pinned fork TypedDict fixture passes",
      "url": "https://app.buildbuddy.io/invocation/5b7b7489-3d3d-403d-a653-07b0b24ca52d"
    }
  ]
},
  {
  "id": "ty-typed-dict-merge",
  "title": "Preserve overwrite direction in TypedDict merges",
  "state": "Qualified operand-acceptance proposal; result-shape work remains internal",
  "summary": "Published 69802ff0 proposes allowing differing TypedDict operands through the existing dict[str, object] fallback. It does not infer the winning schema as a named or fresh contextual result. A separate contextual prototype passes the complete TypedDict fixture with chains, custom and reflected cases, but remains internal and unqualified for submission.",
  "sources": [
    {
      "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
      "detail": "Preserve merge direction, schema values and fresh dictionary results",
      "paths": [
        "crates/ty_python_semantic/src/types/class/typed_dict.rs"
      ]
    }
  ],
  "nextAction": "Keep the operator-acceptance submission decision separate. Continue reviewing and qualifying contextual result precision, overwrite direction and custom/reflected operations before proposing a further contribution.",
  "evidence": [
    {
      "label": "Reviewed implementation",
      "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/class/typed_dict.rs#L6"
    },
    {
      "label": "Current upstream Python reproduction and negative controls",
      "url": "https://app.buildbuddy.io/invocation/ab0aaa8d-3507-4cbb-b815-65e441261a94"
    },
    {
      "label": "Contextual prototype: complete TypedDict fixture and two-operand controls",
      "url": "https://app.buildbuddy.io/invocation/3e61cddd-e160-49f5-8c56-71620e112fb5"
    },
    {
      "label": "Pinned fork directional TypedDict cases pass",
      "url": "https://app.buildbuddy.io/invocation/5b7b7489-3d3d-403d-a653-07b0b24ca52d"
    },
    {
      "label": "Separate qualified operand-acceptance proposal",
      "url": "https://github.com/tamird/ruff/commit/69802ff055d35a8c08cfd7e38e4fd08c5a89e808"
    },
    {
      "label": "Internal contextual prototype: chains, custom and reflected cases",
      "url": "https://app.buildbuddy.io/invocation/5ed4f57c-fcf2-43ef-bc34-5607291cce8c"
    }
  ]
},
  {
    "id": "ty-known-generic-subclass",
    "title": "Specialize known generic subclasses before checking them",
    "state": "Identity fix folded into qualified literal proposal",
    "summary": "The LiteralString identity failure for Sequence[object] and Sequence[Literal[\"a\"]] is covered by qualified 6f397c8007. Exact runtime-class comparison preserves user-defined str subclass and unrelated-class precision; no separate generic-subclass proposal is pending.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Use default specialization for known generic subclass checks",
        "paths": [
          "crates/ty_python_semantic/src/types/class/known.rs"
        ]
      }
    ],
    "nextAction": "Review the amended literal-string proposal; broader generic-subclass requirements remain separate.",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/class/known.rs#L1518"
      },
      {
        "label": "Paired identity comparison and int negative control",
        "url": "https://app.buildbuddy.io/invocation/63bc7c6e-a7d4-4480-9d46-5beab3ca54c3"
      },
      {
        "label": "Existing full semantic Markdown run",
        "url": "https://app.buildbuddy.io/invocation/c2c9d94c-4506-4853-a764-a16b832deaac"
      },
      {
        "label": "Exact amended native commit",
        "url": "https://github.com/tamird/ruff/commit/6f397c80073d12e3acec051c84a8ef07e47fb8e2"
      },
      {
        "label": "Five identity/literal/subclass cases",
        "url": "https://app.buildbuddy.io/invocation/55d27e51-ec03-49a3-83b9-1bba66da7c14"
      },
      {
        "label": "Exact core/semantic/IDE/Markdown/strict Clippy and hooks",
        "url": "https://app.buildbuddy.io/invocation/325fcc07-403f-41e5-92b5-d76e97cb45d5"
      },
      {
        "label": "Rejected widened-str approach loses subclass precision",
        "url": "https://app.buildbuddy.io/invocation/40468890-441d-4991-9eeb-51391fa89fd5"
      }
    ]
  },
  {
    "id": "ty-factory-instance-storage",
    "title": "Separate factory instance fields from class descriptors",
    "state": "Host API design",
    "summary": "Host-created instances need field storage whose callable values remain ordinary fields; class descriptors retain their own binding behavior. Source reviewed at dfe98a7d; extraction and runtime qualification remain incomplete.",
    "sources": [
      {
        "commit": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
        "detail": "Separate factory-supplied immutable instance storage from class descriptors",
        "paths": [
          "crates/ty_python_semantic/src/types/class/dynamic_literal.rs"
        ]
      }
    ],
    "nextAction": "Agree the reusable API; qualify optional and dynamic fields, recursive types, source identity and callable field access.",
    "evidence": [
      {
        "label": "Reviewed implementation",
        "url": "https://github.com/tamird/ruff/blob/dfe98a7daef8d3e8076f20e55ece2f4a98769331/crates/ty_python_semantic/src/types/class/dynamic_literal.rs#L3"
      }
    ]
  },
  {
  "id": "host-buck2-source-modes",
  "title": "Buck2 file modes and builtin scopes",
  "state": "Qualified file-role slice awaiting publication permission",
  "summary": "Local 10808f8 distinguishes Buck2 package annotations from loaded modules and validates module caller arguments using released Buck2 behavior. Ten Sty targets and literal CLI/LSP role changes pass. Automatic approval review blocked the fork push under the earlier publication hold; Tamir’s explicit decision is pending. The candidate is not reachable on the fork.",
  "sources": [],
  "nextAction": "",
  "evidence": [
    {
      "label": "Current dialect and annotation-mode owner",
      "url": "https://github.com/tamird/sty/blob/0e6aed3cf87fe18936ee8c36762e8085eb668af3/crates/starpls_common/src/lib.rs#L21"
    },
    {
      "label": "Current Bazel builtin-extension owner",
      "url": "https://github.com/tamird/sty/blob/0e6aed3cf87fe18936ee8c36762e8085eb668af3/crates/starpls_ide/src/ty/host.rs#L28"
    },
    {
      "label": "Buck2 documents three Starlark environments",
      "url": "https://buck2.build/docs/api/"
    },
    {
      "label": "Native builtin JSON and Markdown boundary probe",
      "url": "https://app.buildbuddy.io/invocation/f342ec8a-af7b-4fc5-9cd6-23bc9a3d4a25"
    },
    {
      "label": "Qualified CLI source/data controls; editor support not claimed",
      "url": "https://app.buildbuddy.io/invocation/42a413bb-c49d-45d0-9877-d80c7b36835b"
    },
    {
      "label": "Exact package-builtin review commit; not main",
      "url": "https://github.com/tamird/sty/commit/d3984734f9a1f72578d35ae956134912f83b5c97"
    },
    {
      "label": "Real BUCK zero errors, dependencies and malformed-call controls",
      "url": "https://app.buildbuddy.io/invocation/e6511973-a063-4b19-bb25-701183fcbebc"
    },
    {
      "label": "Ten repository test targets pass",
      "url": "https://app.buildbuddy.io/invocation/80ca3ad0-2410-4d54-9d01-9525a42a917d"
    },
    {
      "label": "Standard dialect excludes glob and oncall",
      "url": "https://app.buildbuddy.io/invocation/21b7f1d2-aef7-4fb1-a97b-0bd578de3196"
    },
    {
      "label": "Qualified editor follow-up; review branch only",
      "url": "https://github.com/tamird/sty/commit/35c44b0b1c545b7b62cd6b2bfb1764b7f1c56759"
    },
    {
      "label": "Prelude example:native target configures, Sty misses python_binary",
      "url": "https://app.buildbuddy.io/invocation/4251d79d-225f-4cda-b1bb-e22d2b2a27ed"
    },
    {
      "label": "Evaluated native members and aliases have project-specific signatures",
      "url": "https://app.buildbuddy.io/invocation/710c33ad-8fec-4ff4-9c67-ad2612cac7f7"
    },
    {
      "label": "Defining-module docs omit valid Select alternatives",
      "url": "https://app.buildbuddy.io/invocation/430159fb-782d-49d1-b7dc-969b1382826e"
    },
    {
      "label": "Exact local file-role slice:ten Sty targets pass",
      "url": "https://app.buildbuddy.io/invocation/336b2e01-2053-4c31-83a8-5263d6af7c10"
    },
    {
      "label": "Released Buck2, same-file CLI and real editor reclassification",
      "url": "https://app.buildbuddy.io/invocation/e3dc97b7-6926-4b87-8d5a-afbb002fb2c5"
    }
  ],
  "repo": "tamird/sty",
  "group": "community",
  "contributorReview": {
    "kind": "scope",
    "status": "pending",
    "head": "10808f8ce8c879a8d5a7f83d0c8e70da283d2320",
    "url": "https://app.buildbuddy.io/invocation/e3dc97b7-6926-4b87-8d5a-afbb002fb2c5",
    "title": "Allow publishing the qualified Buck2 file-role slice?",
    "summary": "Allow only the pending personal-review fork push for local 10808f8. Automatic approval review blocked it under the prior publication hold; no source approval or main promotion is implied.",
    "body": "Allow publishing exact local Sty commit `10808f8ce8c879a8d5a7f83d0c8e70da283d2320` to `tamird/sty`, branch `review/buck2-evaluation-role`? This records the publication authorization already requested directly from Tamir. The commit is qualified locally but not reachable on the fork; there is no candidate GitHub link.\n\nThe independent slice distinguishes Buck2 package-file annotations from loaded-module behavior and checks module caller arguments. It uses released Buck2 behavior without a proposed native command or custom-signature configuration. [All ten Sty targets pass](https://app.buildbuddy.io/invocation/336b2e01-2053-4c31-83a8-5263d6af7c10); [released Buck2, same-file CLI and real editor reclassification controls pass](https://app.buildbuddy.io/invocation/e3dc97b7-6926-4b87-8d5a-afbb002fb2c5). Its parent 35c44b0 is already reachable on the personal fork.\n\nAutomatic approval review rejected this fork push because of the earlier publication hold. The agent cannot deliver it until Tamir decides. This decision concerns only publishing that exact personal review ref; it does not authorize a main-branch promotion or upstream submission.\n"
  }
},
  {
  "id": "host-buck2-loads",
  "title": "Buck2 cell and data-module loading",
  "state": "Configured parent-relative imports qualified on review branch; not main",
  "summary": "Review-only bcbae42 extends the qualified editor loader at 35c44b0 with configured parent-relative imports. On Buck2 2026-12-01, native Buck2 and Sty CLI accept foo/bar loading ../defs.bzl and reject foo/baz loading ../../defs.bzl with paths.allow_relative_in=[//foo]. The live editor switches target→none→target in one session as the configuration changes. Existing cell/data loading, unsaved-text checking and watcher repair evidence remains below. BXL, workspace references and rename remain outside this scope; VS Code custom names need files.associations.",
  "sources": [],
  "nextAction": "Review and integrate the qualified loading branch separately from the held file-role slice.",
  "evidence": [
    {
      "label": "Existing module-loader interface",
      "url": "https://github.com/tamird/sty/blob/0e6aed3cf87fe18936ee8c36762e8085eb668af3/crates/starpls_ide/src/lib.rs#L965"
    },
    {
      "label": "Buck2 cells configuration",
      "url": "https://buck2.build/docs/concepts/buckconfig/#cells"
    },
    {
      "label": "Buck2 JSON and TOML module contracts",
      "url": "https://buck2.build/docs/users/loading_data/"
    },
    {
      "label": "Actual Buck2 input fails at Bazel initialization",
      "url": "https://app.buildbuddy.io/invocation/c2babb51-15f1-47f1-92db-08e6d148678b"
    },
    {
      "label": "Native cell and alias discovery on the pinned example",
      "url": "https://app.buildbuddy.io/invocation/c5fed1ed-dad8-41b1-b7cf-532942a6e14b"
    },
    {
      "label": "Native cell-local alias data loads and same-daemon edits",
      "url": "https://app.buildbuddy.io/invocation/53ffdd96-d0bd-4ebb-b63c-68364e01673b"
    },
    {
      "label": "Earlier initial Sty Buck2 CLI probe",
      "url": "https://app.buildbuddy.io/invocation/07795528-8030-48ee-9388-46eb9c3c3021"
    },
    {
      "label": "Exact qualified CLI review commit; not main",
      "url": "https://github.com/tamird/sty/commit/1e84a80535a8869c04fdd1f6b71577bc84551148"
    },
    {
      "label": "Ten repository test targets pass",
      "url": "https://app.buildbuddy.io/invocation/b553208b-e09d-4160-8227-1b61455c54c3"
    },
    {
      "label": "Native/CLI cell, data, edit and malformed-input controls",
      "url": "https://app.buildbuddy.io/invocation/42a413bb-c49d-45d0-9877-d80c7b36835b"
    },
    {
      "label": "Qualified package-builtin follow-up clears the three diagnostics",
      "url": "https://app.buildbuddy.io/invocation/e6511973-a063-4b19-bb25-701183fcbebc"
    },
    {
      "label": "Exact editor review commit; not main",
      "url": "https://github.com/tamird/sty/commit/35c44b0b1c545b7b62cd6b2bfb1764b7f1c56759"
    },
    {
      "label": "Native/stdio editor loads, unsaved text, configuration watcher and repair",
      "url": "https://app.buildbuddy.io/invocation/2af6ec49-c169-4737-838c-e123e29066db"
    },
    {
      "label": "Editor candidate:ten repository test targets pass",
      "url": "https://app.buildbuddy.io/invocation/80c362a3-036e-4547-8213-2430b43bb392"
    },
    {
      "label": "Parent editor baseline",
      "url": "https://app.buildbuddy.io/invocation/d5eae7cd-6fc1-4390-8088-6235bd9b3bf1"
    },
    {
      "label": "Qualified parent-relative loading commit; not main",
      "url": "https://github.com/tamird/sty/commit/bcbae42bcf0b87a387e91f2e6bc7d2bb5a0aa167"
    },
    {
      "label": "Buck2 native, CLI and live editor relative-path controls",
      "url": "https://app.buildbuddy.io/invocation/f9dd37bc-16e6-4dc9-8bf4-dbf89900e209"
    },
    {
      "label": "Parent-relative loading candidate: repository suite passes",
      "url": "https://app.buildbuddy.io/invocation/54199dc1-fe87-4a66-acdb-ee8fb527ca92"
    }
  ]
},
  {
    "id": "host-buck2-type-constructors",
    "title": "Buck2 record and enum contracts",
    "state": "Native constructors verified; documentation fix awaiting review",
    "summary": "Buck2’s pinned native probe accepts direct record/enum annotations and rejects their .type spellings, with defaults and nominal identity checked. A separate one-line Starlark library documentation fix is published on the personal review fork; Sty’s staged record constructor checks the real BuildConfigField import when the prelude is available. A stale expanded cell can reverse the verdict on a caller. Enum bindings and stored mutable field types remain open.",
    "sources": [],
    "nextAction": "Review the exact record-documentation submission. Sty owns external-cell source loading and the remaining constructor cases. Qualifying the prototype Buck2 source reader awaits permission for a remote Cargo build.",
    "evidence": [
      {
        "label": "Staged Sty record constructors",
        "url": "https://github.com/tamird/sty/commit/da9a62b09224cdf5f20640ea7322e219bf637ee6"
      },
      {
        "label": "Real Android caller with bundled, expanded and stale sources",
        "url": "https://app.buildbuddy.io/invocation/89a68322-0162-4723-9da1-d17fae9057e4"
      },
      {
        "label": "Buck2 source artifact matches the bundled prelude",
        "url": "https://app.buildbuddy.io/invocation/5fd82ef7-8396-4c5e-ab9b-9cbc4c44e392"
      },
      {
        "label": "Buck2 record and field API",
        "url": "https://buck2.build/docs/api/starlark/#record"
      },
      {
        "label": "Starlark Rust annotation and constructor semantics",
        "url": "https://github.com/meta/starlark-rust/blob/main/docs/types.md"
      },
      {
        "label": "Current Bazel-specific declaration generation",
        "url": "https://github.com/tamird/sty/blob/0e6aed3cf87fe18936ee8c36762e8085eb668af3/crates/starpls_ide/src/ty/native.rs#L1"
      },
      {
        "label": "Pinned native Buck2 constructor/default/nominality controls",
        "url": "https://app.buildbuddy.io/invocation/14e327d5-d9fe-484a-828e-076a5699506d"
      },
      {
        "label": "Exact one-line native documentation commit",
        "url": "https://github.com/tamird/starlark-rust/commit/54243faff9eb43faa248f0f840a950a43f8e04c4"
      },
      {
        "label": "Replacement returns 80; old annotation spelling rejected",
        "url": "https://app.buildbuddy.io/invocation/96ef02f5-289d-4dd1-bc4a-2cc962744039"
      }
    ],
    "repo": "meta/starlark-rust",
    "group": "language",
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "54243faff9eb43faa248f0f840a950a43f8e04c4",
      "baseHead": "6481e0342a74c795f49886ccec4b5852f9d103f9",
      "url": "https://github.com/tamird/starlark-rust/commit/54243faff9eb43faa248f0f840a950a43f8e04c4",
      "title": "Submit the record annotation documentation fix",
      "summary": "Approve submitting the exact one-line documentation correction to meta/starlark-rust. The replacement example returns 80 and the old spelling is rejected by the native parser.",
      "body": "Approve submitting [54243faff](https://github.com/tamird/starlark-rust/commit/54243faff9eb43faa248f0f840a950a43f8e04c4) to [meta/starlark-rust](https://github.com/meta/starlark-rust)? Its parent is `6481e0342`. The commit is on the personal review fork; no upstream PR has been opened.\n\nThe one-line Rust documentation change uses `MyRecord` directly as an annotation, replacing `MyRecord.type`: `def get_port(server: MyRecord) -> int:`. [The native probe](https://app.buildbuddy.io/invocation/96ef02f5-289d-4dd1-bc4a-2cc962744039) returns 80 with the replacement and records the parser diagnostic for the old spelling.\n\nThis is a documentation correction. The broader Sty record/enum constructor bindings remain separate from this submission.\n"
    }
  },
  {
    "id": "ty-host-parser",
    "title": "Honor host-reported source types",
    "state": "Notebook-only upstream fix; host stub question open",
    "summary": "At f640dffe, Ruff #31322 delivers IPython grammar for notebook cells and an E2E regression only. Ordinary text retains path-based file.source_type(db); the earlier System override was removed, so .bzli host stub support was not delivered. Tamir posted the separate host-classification question to Micha.",
    "evidence": [
      {
        "label": "Published notebook/host-boundary clarification",
        "url": "https://github.com/astral-sh/ruff/pull/31322#issuecomment-7392524541"
      },
      {
        "label": "Submitted RuffPR #31322",
        "url": "https://github.com/astral-sh/ruff/pull/31322"
      },
      {
        "label": "Submitted ready PR #31322",
        "url": "https://github.com/astral-sh/ruff/pull/31322"
      },
      {
        "label": "Published amended System source-type proposal",
        "url": "https://github.com/tamird/ruff/commit/b334b458355d3df7659e8f872603d58184dfd96e"
      },
      {
        "label": "Upstream negative control: extensionless notebook",
        "url": "https://app.buildbuddy.io/invocation/4a220522-10a2-4897-9cf0-63631955f192"
      },
      {
        "label": "Amended native notebook and reopen tests",
        "url": "https://app.buildbuddy.io/invocation/27f78371-3cae-48a9-9da1-77c75c4e34f4"
      },
      {
        "label": "Actual parsed virtual text",
        "url": "https://app.buildbuddy.io/invocation/58b9cc6a-ffb1-4b44-9b5c-10cdec167ad1"
      },
      {
        "label": "Stub/Python invalidation and virtual .pyi",
        "url": "https://app.buildbuddy.io/invocation/5b667d70-c264-4f79-905b-1892406652fd"
      },
      {
        "label": "Six broad native targets",
        "url": "https://app.buildbuddy.io/invocation/08823b6b-1a5d-4fa0-ad09-696c41684ddf"
      },
      {
        "label": "Sty adoption: 140 CLI and 612 IDE tests",
        "url": "https://app.buildbuddy.io/invocation/84f593f5-ed1d-4f13-b3cf-e94f9308069d"
      },
      {
        "label": "Exact-final style qualification",
        "url": "https://app.buildbuddy.io/invocation/c81987cc-17fe-4610-8566-72d94c59ac15"
      },
      {
        "label": "Matched optimized tomllib benchmark",
        "url": "https://app.buildbuddy.io/invocation/cf106182-7c9f-4d78-96e3-18d8c1e787e7"
      },
      {
        "label": "Published System source-type proposal",
        "url": "https://github.com/tamird/ruff/commit/133d250a1cce7043bf896bf5fb2d4c3194084d62"
      },
      {
        "label": "Upstream parent: extensionless notebook %pwd failure",
        "url": "https://app.buildbuddy.io/invocation/4a220522-10a2-4897-9cf0-63631955f192"
      },
      {
        "label": "Replacement: extensionless notebook %pwd passes",
        "url": "https://app.buildbuddy.io/invocation/848f7900-5197-45f0-8d3f-0f087abe2528"
      },
      {
        "label": "Replacement native suites and style checks",
        "url": "https://app.buildbuddy.io/invocation/b5bf3458-2b9c-4029-8bd6-883bba6696a2"
      },
      {
        "label": "Replacement invalidation and no-self-navigation controls",
        "url": "https://app.buildbuddy.io/invocation/b0cc6365-8a58-4f19-8f6a-66fbe1f69e10"
      },
      {
        "label": "Sty adoption: 752 passing tests",
        "url": "https://app.buildbuddy.io/invocation/58a9be26-eea1-496b-92f4-aa1b2da6bd9b"
      },
      {
        "label": "Optimized measurements with reversed run order",
        "url": "https://app.buildbuddy.io/invocation/7238580b-a211-4807-8619-7eb5455e8064"
      },
      {
        "label": "Published Standard loader guard fix",
        "url": "https://github.com/tamird/sty/commit/784aeb3a88cc7ee8508b704157396bf456b88f9e"
      },
      {
        "label": "Passing Sty CLI test target for the loader fix",
        "url": "https://app.buildbuddy.io/invocation/4a03b8c7-0712-40da-8a28-3560c074a797"
      },
      {
        "label": "Original .bzli declaration-file contract",
        "url": "https://github.com/tamird/sty/commit/eb6106bd573ef8316a254ab5b72369c2b3fd2554"
      },
      {
        "label": "Exact-head source/stub overrides, navigation and constructor defaults",
        "url": "https://app.buildbuddy.io/invocation/87aa00e2-1de0-4a55-a843-db467ecd4dbe"
      },
      {
        "label": "Matched optimized tomllib timings against the actual upstream parent",
        "url": "https://app.buildbuddy.io/invocation/693224c6-9f08-4b84-a22b-0dc3a451319d"
      },
      {
        "label": "Native correctness checks on the unchanged f3afeac source",
        "url": "https://app.buildbuddy.io/invocation/74e424c1-bcab-4648-9eba-7d8505610cba"
      },
      {
        "label": "Current Sty editor and loader adapter tests",
        "url": "https://app.buildbuddy.io/invocation/efe5a29a-8bf9-43f0-ad83-028c97baac04"
      },
      {
        "label": "Two-document editor and loader test",
        "url": "https://app.buildbuddy.io/invocation/4fe79743-af87-4c5c-9bac-8afbc4ab92fa"
      },
      {
        "label": "Earlier accessor qualification",
        "url": "https://app.buildbuddy.io/invocation/ac42d5dc-43b3-4203-9a59-a704747b0876"
      },
      {
        "label": "Pre-navigation-fix probe",
        "url": "https://app.buildbuddy.io/invocation/01d1ba2c-215f-4fd3-b91b-148f67b333da"
      },
      {
        "label": "Definition resolution on the upstream parent",
        "url": "https://github.com/astral-sh/ruff/blob/fbabe4c5e1cecd9d5df65c027a4bfb81606a578a/crates/ty_python_semantic/src/types/definition_resolution.rs#L72-L76"
      }
    ],
    "sources": [
      {
        "commit": "dbaf2b63ba2a5bdcd51cfb4e0bdbc03cdd3ebda4",
        "detail": "Allow explicit grammar in cached Python parses",
        "paths": [
          "crates/ruff_db/src/lib.rs",
          "crates/ruff_db/src/parsed.rs",
          "crates/ruff_python_ast/src/lib.rs"
        ]
      },
      {
        "commit": "43e2ef185fd950d5965823012b1ed59b15392db0",
        "detail": "Separate embedded semantic program identities",
        "paths": [
          "crates/ty_python_core/src/program.rs",
          "crates/ty_python_core/src/program_file.rs"
        ]
      },
      {
        "commit": "d441e20a8f9fdefc1ffd75af8f7f430013c232ae",
        "detail": "Allow embedders to select a module parser",
        "paths": [
          "crates/ruff_db/src/lib.rs",
          "crates/ruff_db/src/parsed.rs"
        ]
      },
      {
        "commit": "8bb0b9cb0384ffd567841eedfc863e002706e281",
        "detail": "Allow embedders to parse detached annotations",
        "paths": [
          "crates/ruff_db/src/lib.rs",
          "crates/ruff_db/src/parsed.rs"
        ]
      },
      {
        "commit": "5ec8d1ed1b58f5b57b990daed5a1176130809e4f",
        "detail": "Parse type parameters at an offset in the source",
        "paths": [
          "crates/ruff_python_parser/src/lib.rs",
          "crates/ruff_python_parser/src/parser/mod.rs",
          "crates/ruff_python_parser/src/parser/statement.rs"
        ]
      }
    ],
    "nextAction": "Await Micha’s response on the separate host stub-classification boundary; keep Sty fork behavior distinct from the notebook-only upstream change."
  },
  {
    "id": "ty-host-contracts",
    "title": "Host-supplied semantic contracts",
    "state": "Host-extension design",
    "summary": "Keep reusable extension points separate from Bazel providers, contexts and rule reflection. sty consumes the provided_* database contract; accepting the entire Bazel model into ty is not assumed.",
    "sources": [
      {
        "commit": "e7b5ba34b42483c4774dab0f3865592a6d5501cc",
        "detail": "Accept embedded source bindings and builtins",
        "paths": [
          "crates/ty_python_core/src/builder.rs",
          "crates/ty_python_core/src/db.rs",
          "crates/ty_python_core/src/definition.rs",
          "crates/ty_python_core/src/lib.rs",
          "crates/ty_python_semantic/src/db.rs",
          "crates/ty_python_semantic/src/lexical_name_path.rs",
          "crates/ty_python_semantic/src/lib.rs",
          "crates/ty_python_semantic/src/place.rs",
          "crates/ty_python_semantic/src/semantic_model.rs",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/context.rs",
          "crates/ty_python_semantic/src/types/definition_resolution.rs",
          "crates/ty_python_semantic/src/types/diagnostic.rs",
          "crates/ty_python_semantic/src/types/generics.rs",
          "crates/ty_python_semantic/src/types/ide_support.rs",
          "crates/ty_python_semantic/src/types/ide_support/unused_bindings.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/imports.rs",
          "crates/ty_python_semantic/src/types/infer/builder/suspicious_conditions/diagnostic.rs",
          "crates/ty_python_semantic/src/types/infer/builder/suspicious_conditions/exemptions.rs",
          "crates/ty_python_semantic/src/types/provided.rs",
          "crates/ty_python_semantic/src/types/provided/source_tests.rs"
        ]
      },
      {
        "commit": "5078c1f9f0b2f30aa0ecf2b978487410373d7b7d",
        "detail": "Model embedded factories with ordinary Ty types",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/ide_support/all_members.md",
          "crates/ty_python_semantic/src/db.rs",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/call.rs",
          "crates/ty_python_semantic/src/types/call/bind.rs",
          "crates/ty_python_semantic/src/types/call/checked.rs",
          "crates/ty_python_semantic/src/types/callable.rs",
          "crates/ty_python_semantic/src/types/class/dynamic_literal.rs",
          "crates/ty_python_semantic/src/types/class/known.rs",
          "crates/ty_python_semantic/src/types/display.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/new_class.rs",
          "crates/ty_python_semantic/src/types/infer/builder/type_call.rs",
          "crates/ty_python_semantic/src/types/instance.rs",
          "crates/ty_python_semantic/src/types/list_members.rs",
          "crates/ty_python_semantic/src/types/provided.rs",
          "crates/ty_python_semantic/src/types/provided/data.rs",
          "crates/ty_python_semantic/src/types/provided/tests.rs",
          "crates/ty_python_semantic/src/types/signatures.rs"
        ]
      },
      {
        "commit": "23fa67398bdc5e361bdacd52e4b979131c1aa83f",
        "detail": "Share checked calls with native refinements",
        "paths": [
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/call.rs",
          "crates/ty_python_semantic/src/types/call/bind.rs",
          "crates/ty_python_semantic/src/types/call/checked.rs",
          "crates/ty_python_semantic/src/types/class/known.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/function.rs"
        ]
      },
      {
        "commit": "45c16c583a0ac6042b0bf49b1296b3bdac746713",
        "detail": "Check supplied assignment annotations",
        "paths": [
          "crates/ty_python_core/src/db.rs",
          "crates/ty_python_core/src/definition.rs",
          "crates/ty_python_semantic/src/semantic_model.rs",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/diagnostic.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/provided/source_tests.rs"
        ]
      }
    ],
    "nextAction": "Migrate supplied bindings into the current PlaceLoadResolver owning mechanism introduced by upstream #29791; agree a maintainable host API before proposing it.",
    "evidence": [
      {
        "label": "Upstream PlaceLoadResolver refactor #29791",
        "url": "https://github.com/astral-sh/ruff/pull/29791"
      }
    ]
  },
  {
  "id": "ty-selected-toolchain-fields",
  "title": "Selected toolchain fields and indexed host bounds",
  "state": "Required-label lookup delivered; field ABI remains open",
  "summary": "Sty 71f3d75 preserves required same-module toolchain labels through ctx.toolchains lookup, including config_common.toolchain_type(...). Optional or dynamic access still includes None. Apple lipo remains a distinct gap: its optional ToolchainInfo.lipo_info field has no declared provider contract.",
  "sources": [
    {
      "commit": "ec5ee4693e7c1cf9a4ba432e3b0f4d494e89b805",
      "detail": "The existing subscript result-bound hook receives a file and receiver, but no index. Per-toolchain results need the inferred key as well.",
      "paths": [
        "crates/ty_python_semantic/src/db.rs",
        "crates/ty_python_semantic/src/types/infer/builder/subscript.rs"
      ]
    }
  ],
  "nextAction": "Keep the required-label delivery separate from the Apple field-contract investigation. Establish an enforced field ABI; forcing mandatory registration or enumerating selected producers does not declare one.",
  "evidence": [
    {
      "label": "Bazel 9.3.1 selected-toolchain replacement probe",
      "url": "https://app.buildbuddy.io/invocation/d9603257-a7df-4706-a3ce-254d442e9b86"
    },
    {
      "label": "Bazel 9.3 aspect toolchain access",
      "url": "https://github.com/bazelbuild/bazel/blob/9.3.0/src/main/java/com/google/devtools/build/lib/starlarkbuildapi/platform/ToolchainContextApi.java#L43"
    },
    {
      "label": "Bazel 9.3 wildcard toolchain propagation",
      "url": "https://github.com/bazelbuild/bazel/blob/9.3.0/src/main/java/com/google/devtools/build/lib/packages/AspectPropagationEdgesSupplier.java#L226"
    },
    {
      "label": "Required-label LLVM comparison: only two absence diagnostics removed",
      "url": "https://app.buildbuddy.io/invocation/b77ea379-b96c-49cb-bf0b-8ab72b4959d8"
    },
    {
      "label": "Optional and shared-implementation negative controls",
      "url": "https://app.buildbuddy.io/invocation/d9fa289d-bba6-4985-ab00-58fe0da81304"
    },
    {
      "label": "Exact Sty 71f3d75: ten test targets pass",
      "url": "https://app.buildbuddy.io/invocation/07d295df-909c-4564-bea0-bc1b24fdc568"
    },
    {
      "label": "Nested-provider pattern endorsed upstream",
      "url": "https://github.com/bazelbuild/starlark/issues/12#issuecomment-754748370"
    },
    {
      "label": "Expected provider on toolchain_type proposal; closed inactive",
      "url": "https://github.com/bazelbuild/bazel/issues/6015"
    }
  ]
},
  {
    "id": "ty-dictionary-flow",
    "title": "Dictionary observations and flow precision",
    "state": "Requires current-upstream reconciliation",
    "summary": "Track allocation contents, indexed writes, membership guards and finite keyword schemas. Overlaps the local and conditional keyword dictionary work already in upstream review.",
    "sources": [
      {
        "commit": "956ddb3c7cd4f1e55d6e83e315c5553e5cd42532",
        "detail": "Move dictionary observations out of call checking",
        "paths": [
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/call.rs",
          "crates/ty_python_semantic/src/types/call/arguments.rs",
          "crates/ty_python_semantic/src/types/call/bind.rs",
          "crates/ty_python_semantic/src/types/call/checked.rs",
          "crates/ty_python_semantic/src/types/dictionary.rs",
          "crates/ty_python_semantic/src/types/typed_dict.rs"
        ]
      },
      {
        "commit": "74d28cc028a02fa315e40b6c368b62e73beaf794",
        "detail": "Track dictionary contents through control flow",
        "paths": [
          "crates/ty_python_core/src/builder.rs",
          "crates/ty_python_core/src/builder/dictionary_contents.rs",
          "crates/ty_python_core/src/builder/loop_bindings_visitor.rs",
          "crates/ty_python_core/src/definition.rs",
          "crates/ty_python_core/src/lib.rs",
          "crates/ty_python_core/src/member.rs",
          "crates/ty_python_core/src/place.rs",
          "crates/ty_python_core/src/symbol.rs",
          "crates/ty_python_core/src/use_def.rs",
          "crates/ty_python_core/src/use_def/place_state.rs",
          "crates/ty_python_semantic/resources/mdtest/call/dictionary_contents.md",
          "crates/ty_python_semantic/resources/mdtest/call/local_dictionary_unpacking.md",
          "crates/ty_python_semantic/src/lexical_name_path.rs",
          "crates/ty_python_semantic/src/place.rs",
          "crates/ty_python_semantic/src/semantic_model.rs",
          "crates/ty_python_semantic/src/types/call/arguments.rs",
          "crates/ty_python_semantic/src/types/diagnostic.rs",
          "crates/ty_python_semantic/src/types/dictionary.rs",
          "crates/ty_python_semantic/src/types/dictionary/contents.rs",
          "crates/ty_python_semantic/src/types/ide_support.rs",
          "crates/ty_python_semantic/src/types/ide_support/unused_bindings.rs",
          "crates/ty_python_semantic/src/types/infer.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/suspicious_conditions/exemptions.rs",
          "crates/ty_python_semantic/src/types/narrow.rs",
          "crates/ty_python_semantic/src/types/provided/tests.rs"
        ]
      },
      {
        "commit": "08fb15feb45a15b7b23091ab529d5c18944d3ca4",
        "detail": "[ty] Move dictionary inventory joining to DictionaryItems",
        "paths": [
          "crates/ty_python_semantic/src/types/dictionary.rs",
          "crates/ty_python_semantic/src/types/dictionary/contents.rs"
        ]
      },
      {
        "commit": "352ce32f76a8416551cb72d66dfa4f6d75a7c7e9",
        "detail": "[ty] Accept immediately guarded dictionary reads",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/narrow/conditionals/in.md",
          "crates/ty_python_semantic/src/types/dictionary.rs",
          "crates/ty_python_semantic/src/types/infer/builder/subscript.rs",
          "crates/ty_python_semantic/src/types/subscript.rs"
        ]
      }
    ],
    "nextAction": "Compare current upstream and PRs29138/29141/29186, isolate remaining Python regressions, then port through shared index/inference machinery.",
    "evidence": [
      {
        "label": "Upstream overlapping design #29138",
        "url": "https://github.com/astral-sh/ruff/pull/29138"
      },
      {
        "label": "Upstream overlapping design #29141",
        "url": "https://github.com/astral-sh/ruff/pull/29141"
      },
      {
        "label": "Upstream overlapping design #29186",
        "url": "https://github.com/astral-sh/ruff/pull/29186"
      }
    ]
  },
  {
    "id": "ty-solver-inference",
    "title": "Solver and callable generic inference",
    "state": "Requires current-upstream reconciliation",
    "summary": "General constraint solving, callable/generic inference and type-variable improvements need separate Python regressions before porting. The existing LLVM callback case with a fresh list of \"ok\" and list[Literal[\"ok\"]] fails on the fork and pristine upstream. A fix passes the strengthened existing fixture; broader qualification is in progress.",
    "sources": [
      {
        "commit": "b49d6ea5e7727b10015e87e3a8e2584b1d59560b",
        "detail": "[ty] Isolate inference for call candidates",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/call/union.md",
          "crates/ty_python_semantic/resources/mdtest/generics/legacy/classes.md",
          "crates/ty_python_semantic/resources/mdtest/generics/legacy/paramspec.md",
          "crates/ty_python_semantic/resources/mdtest/generics/pep695/classes.md",
          "crates/ty_python_semantic/resources/mdtest/generics/pep695/paramspec.md",
          "crates/ty_python_semantic/src/types/call/bind.rs"
        ]
      },
      {
        "commit": "5becae77b1455155940db1570e93be80f40a270a",
        "detail": "[ty] Separate atomic constraint operations",
        "paths": [
          "crates/ty_python_semantic/src/types/constraints/sequents.rs",
          "crates/ty_python_semantic/src/types/constraints/variables.rs"
        ]
      },
      {
        "commit": "bfd71700b5ff0922f3e570c79ba866098e567368",
        "detail": "[ty] Group solver bounds by type variable",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/type_properties/materialization.md",
          "crates/ty_python_semantic/src/types/constraints.rs",
          "crates/ty_python_semantic/src/types/constraints/solutions.rs"
        ]
      },
      {
        "commit": "18bf8b414cd2e2387f4a201cc8681a19211751f6",
        "detail": "Preserve generics through pending narrowing",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/generics/legacy/functions.md",
          "crates/ty_python_semantic/resources/mdtest/generics/pep695/functions.md",
          "crates/ty_python_semantic/src/types/generics.rs",
          "crates/ty_python_semantic/src/types/ide_support/unreachable_code.rs"
        ]
      }
    ],
    "nextAction": "Finish qualification of the fresh-literal callback fix, including the actual LLVM corpus case, before preparing an upstream proposal. Continue isolating the remaining solver improvements.",
    "evidence": [
      {
        "label": "Pristine upstream literal-callback failure",
        "url": "https://app.buildbuddy.io/invocation/807642d3-cc5a-4840-af59-3be7eb523295"
      }
    ]
  },
  {
    "id": "ty-overload-bodies",
    "title": "Annotated overload implementation analysis",
    "state": "Requires current-upstream reconciliation",
    "summary": "Sty now pairs overloaded interfaces with checked source bodies and uses the same finite domains for strictness. General Python body-domain analysis still needs an upstream split and review.",
    "sources": [
      {
        "commit": "a8439ae9f7959c5ad2c82fb6a06180f8735839fa",
        "detail": "[ty] Prototype overload body domains",
        "paths": [
          "crates/ty_python_semantic/src/place.rs",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/context.rs",
          "crates/ty_python_semantic/src/types/infer.rs",
          "crates/ty_python_semantic/src/types/infer/body_domain.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/function.rs"
        ]
      },
      {
        "commit": "07b86b2901fc89973eb4ee226dc1694e6b549fa6",
        "detail": "[ty] Use complete overload body analysis",
        "paths": [
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/call/bind.rs",
          "crates/ty_python_semantic/src/types/context.rs",
          "crates/ty_python_semantic/src/types/diagnostic.rs",
          "crates/ty_python_semantic/src/types/ide_support.rs",
          "crates/ty_python_semantic/src/types/infer.rs",
          "crates/ty_python_semantic/src/types/infer/body_domain.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/annotation_expression.rs",
          "crates/ty_python_semantic/src/types/infer/builder/suspicious_conditions/diagnostic.rs",
          "crates/ty_python_semantic/src/types/string_annotation.rs"
        ]
      },
      {
        "commit": "4b54a19d0cb52d081ba052fee443450a2dcaa904",
        "detail": "Use declared overloads for annotated implementations",
        "paths": [
          "crates/ty_python_semantic/src/types/function.rs",
          "crates/ty_python_semantic/src/types/provided/source_tests.rs",
          "crates/ty_python_semantic/src/types/string_annotation.rs"
        ]
      }
    ],
    "evidence": [
      {
        "label": "Restored checked Starlark interfaces",
        "url": "https://github.com/tamird/sty/commit/9f8e3aa"
      },
      {
        "label": "Historical removal of Starlark overload support",
        "url": "https://github.com/tamird/sty/commit/5960a4bda9c70ea815747b4ab3a5c35c6fdd0bcf"
      },
      {
        "label": "Current body-domain test exercises upstream reachability checkpoints",
        "url": "https://github.com/tamird/ruff/blob/afbd0d25a528ccdfb782a8985316128a7cccf7e3/crates/ty_python_semantic/src/types/infer/body_domain.rs#L2760"
      },
      {
        "label": "Upstream statement-call checkpoint implementation",
        "url": "https://github.com/astral-sh/ruff/pull/30561"
      }
    ],
    "nextAction": "Repair with_cfg dictionary-union admission and the fork-only generic callback rejection; compare the remaining body-domain APIs with upstream."
  },
  {
    "id": "ty-saved-tag-narrowing",
    "title": "Saved conditions and tagged-union narrowing",
    "state": "Requires current-upstream reconciliation",
    "summary": "Type-test results saved in values and tagged dictionary unions retain useful branch facts. Separate general Python flow improvements from Starlark type() string semantics.",
    "sources": [
      {
        "commit": "ca48a9779386a7e0ee171e99e57e5c7c8f5d738b",
        "detail": "[ty] Narrow through saved runtime type tests",
        "paths": [
          "crates/ty_python_core/src/builder.rs",
          "crates/ty_python_core/src/use_def.rs",
          "crates/ty_python_semantic/resources/mdtest/narrow/type.md",
          "crates/ty_python_semantic/src/types/ide_support/unused_bindings.rs",
          "crates/ty_python_semantic/src/types/narrow.rs",
          "crates/ty_python_semantic/src/types/provided/tests.rs"
        ]
      },
      {
        "commit": "fd259774b672dd8d5f1e500d4eb89c1a5e716c43",
        "detail": "[ty] Narrow unions through saved attribute tags",
        "paths": [
          "crates/ty_python_core/src/builder.rs",
          "crates/ty_python_semantic/resources/mdtest/narrow/aliased_conditions.md",
          "crates/ty_python_semantic/src/types/narrow.rs"
        ]
      },
      {
        "commit": "ea11b62358b4197de3bcbf8b0e2497aeeff71cf5",
        "detail": "Narrow tagged unions through saved subscripts",
        "paths": [
          "crates/ty_python_core/src/builder.rs",
          "crates/ty_python_semantic/resources/mdtest/narrow/aliased_conditions.md",
          "crates/ty_python_semantic/src/types/narrow.rs"
        ]
      }
    ],
    "evidence": [
      {
        "label": "Unqualified global prototype and revised comments",
        "url": "https://github.com/tamird/ruff/commit/7b813717d3098e237cf8beb97eb5f046bf6230bc"
      },
      {
        "label": "Core, semantic, IDE, format, Clippy and four Markdown fixtures pass",
        "url": "https://app.buildbuddy.io/invocation/f2220608-b748-4af2-8b82-ecd4f5d98750"
      },
      {
        "label": "Related proposal drops required truthiness guards",
        "url": "https://github.com/astral-sh/ruff/pull/27106"
      },
      {
        "label": "Composition check reproduces range | str false positive",
        "url": "https://app.buildbuddy.io/invocation/a35b07c9-e754-4b32-a922-9afd35d10364"
      }
    ],
    "nextAction": "Reject global guard removal: full upstream Markdown has 24 new failing fixtures and current project checks add diagnostics. Fix the original string-splitting bug without discarding internal guards. Saved runtime type tests and tagged-union mechanisms still need separate reconciliation."
  },
  {
    "id": "ty-contextual-empty",
    "title": "Contextual empty collection inference",
    "state": "Requires current-upstream reconciliation",
    "summary": "Empty collection defaults and call arguments can require expected-type context; the merged empty-peer change is a template, not proof this whole unit is upstream. The fresh-literal callback fix is now qualified in the fork and passes the actual LLVM corpus case. The expanded official port covers both bounded and unbounded type variables and passes native suites and all 532 default Markdown fixtures. The fork backport passes the current corpus. The official port is withheld after benchmarks found material inference overhead; a correction must preserve required return precision.",
    "sources": [
      {
        "commit": "604759e7cb541d2d2c1443c2d6f00ee987e4c4a9",
        "detail": "Infer nonempty collection branches first; this lineage is already upstream in #29131, so subtract it before identifying remaining work",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/conditional/if_expression.md",
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      },
      {
        "commit": "c58c6ae7d2ff11d9ff1311140f97a52da4c30fde",
        "detail": "[ty] Preserve empty collection context",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/bidirectional.md",
          "crates/ty_python_semantic/src/types/call/bind.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      },
      {
        "commit": "372b2fc678e8190c0188bc0a399e71a413a4446d",
        "detail": "[ty] Use return types for empty dictionaries",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/bidirectional.md",
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      }
    ],
    "nextAction": "Find a smaller callback-inference change that preserves the shared-TypeVar TypedDict case, then measure it on current upstream. Keep the stored-collection overlap with #27665 separate.",
    "evidence": [
      {
        "label": "Merged empty collection peer inference #29131",
        "url": "https://github.com/astral-sh/ruff/pull/29131"
      }
    ]
  },
  {
    "id": "ty-editor-api",
    "title": "Reusable editor queries",
    "state": "Syntax-range and file-local reference proposals qualified; Sty editor fixes delivered",
    "summary": "4ad86596 qualifies the minimal database boundary for selection and folding ranges. Separately, published Sty 89a5b1f uses the selected active overload in signature help; reusable semantic tokens, references and other host policies remain separate. The parent returned two getattr signatures without activeSignature; the candidate selects index 1 and highlights the default at parameter index 2. Published Sty ab95699 selects declaration names in document symbols; 599654c navigates to the matching BUILD target name and respects the client’s per-method link capability. Separate 4081a777 qualifies semantic file-local reference search for caller-supplied names and definitions, including local aliases; document highlights now use that owner. CLI/UI performance is unmeasured.",
    "sources": [
      {
        "commit": "7ff920b199c5094e91de972c472abc8aee60f796",
        "detail": "Share active signature parameter selection",
        "paths": [
          "crates/ty_ide/src/signature_help.rs",
          "crates/ty_python_semantic/src/types/ide_support.rs"
        ]
      },
      {
        "commit": "71f92d63100ccd58bb9441ca4ec9c9bc3e88674a",
        "detail": "Share semantic token classification",
        "paths": [
          "crates/ty_ide/src/lib.rs",
          "crates/ty_ide/src/semantic_tokens.rs"
        ]
      },
      {
        "commit": "bc6cd6ade301e7880ed630a6ddb906c1a68849a6",
        "detail": "Expose file-local semantic references",
        "paths": [
          "crates/ty_ide/src/lib.rs",
          "crates/ty_ide/src/references.rs"
        ]
      },
      {
        "commit": "e21beab86ff5bfb3071cf81fb35abcecf6ac8356",
        "detail": "Separate inlay hints from Python edits",
        "paths": [
          "crates/ty_ide/src/inlay_hints.rs",
          "crates/ty_ide/src/lib.rs"
        ]
      }
    ],
    "nextAction": "Review the two exact syntax-range and file-local reference proposals. Keep semantic tokens, host-wide references and rename requirements separate.",
    "evidence": [
      {
        "label": "Qualified syntax-range database proposal",
        "url": "https://github.com/tamird/ruff/commit/4ad865961bd02ded5653c6ef51d66c7c30b2308c"
      },
      {
        "label": "Published active-overload signature help",
        "url": "https://github.com/tamird/sty/commit/89a5b1fddbf85f941fc660f9a39bd9b78f6ec471"
      },
      {
        "label": "Actual stdio overload selection and ten Sty test targets",
        "url": "https://app.buildbuddy.io/invocation/e4ec3fb5-47c8-4123-95ed-8e865d4f6741"
      },
      {
        "label": "Published declaration-name document symbols",
        "url": "https://github.com/tamird/sty/commit/ab95699847c56131ac46197c9775c6adcce97d70"
      },
      {
        "label": "Document-symbol range qualification",
        "url": "https://app.buildbuddy.io/invocation/d6ad3d3a-91a4-4b76-bcd9-25552f0b4309"
      },
      {
        "label": "Published matching BUILD target navigation",
        "url": "https://github.com/tamird/sty/commit/599654cb8f48752386c08e0b0fe1e8b586405c15"
      },
      {
        "label": "Ten Sty targets and mixed native LSP method-capability tests",
        "url": "https://app.buildbuddy.io/invocation/d77416dc-8404-4a19-ba0c-d3956d706448"
      },
      {
        "label": "Qualified file-local semantic reference proposal",
        "url": "https://github.com/tamird/ruff/commit/4081a777677354dc930e851c72f09212aba2f3f8"
      },
      {
        "label": "IDE suite and retained shadowing/declaration fixture",
        "url": "https://app.buildbuddy.io/invocation/8b491491-563b-4da9-a8fd-8137b12045c4"
      },
      {
        "label": "Reference proposal: strict Clippy and rustfmt",
        "url": "https://app.buildbuddy.io/invocation/0d7d812a-7738-40e0-a8ed-439db318d218"
      }
    ]
  },
  {
    "id": "ty-diagnostic-policy",
    "title": "Host diagnostic and suppression policy",
    "state": "Requires current-upstream reconciliation",
    "summary": "Separate host diagnostic selection and suppression policy from shared diagnostic production.",
    "sources": [
      {
        "commit": "fc3b29f0adb11528151e387373eea142481a5218",
        "detail": "Allow embedders to require valid suppressions",
        "paths": [
          "crates/ty/docs/rules.md",
          "crates/ty_python_semantic/resources/lint_docs/blanket-ignore-comment.md",
          "crates/ty_python_semantic/src/lint.rs",
          "crates/ty_python_semantic/src/suppression.rs",
          "crates/ty_python_semantic/src/suppression/unused.rs",
          "ty.schema.json"
        ]
      },
      {
        "commit": "5ee6d94cf53e4746684f7048666274b6060afbaf",
        "detail": "[ty] Require scoped suppressions for embedders",
        "paths": [
          "crates/ty/docs/rules.md",
          "crates/ty_python_semantic/resources/lint_docs/blanket-ignore-comment.md",
          "crates/ty_python_semantic/src/lint.rs",
          "crates/ty_python_semantic/src/suppression.rs",
          "ty.schema.json"
        ]
      }
    ],
    "nextAction": "Compare surviving source with current upstream, classify host-only policy separately, and reproduce each general improvement before preparing a qualified proposal."
  },
  {
    "id": "ty-host-runtime",
    "title": "Host iterator, string and Boolean semantics",
    "state": "Requires current-upstream reconciliation",
    "summary": "Reconcile host runtime differences with Python defaults and keep Starlark behavior explicit.",
    "sources": [
      {
        "commit": "5dc76a7745ed08465ec32f3003a9bce384822a81",
        "detail": "Respect declared string iteration contracts",
        "paths": [
          "Cargo.lock",
          "crates/ty_python_semantic/Cargo.toml",
          "crates/ty_python_semantic/src/db.rs",
          "crates/ty_python_semantic/src/types/iteration.rs",
          "crates/ty_python_semantic/src/types/relation.rs",
          "crates/ty_python_semantic/src/types/tests.rs"
        ]
      },
      {
        "commit": "d5b2f3db259cd1d0b6e3f8200f48b70be61911bd",
        "detail": "Gate Boolean numeric literal optimizations",
        "paths": [
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/class/known.rs",
          "crates/ty_python_semantic/src/types/enums.rs",
          "crates/ty_python_semantic/src/types/equality.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs",
          "crates/ty_python_semantic/src/types/infer/builder/enum_call.rs",
          "crates/ty_python_semantic/src/types/infer/comparisons.rs",
          "crates/ty_python_semantic/src/types/instance.rs",
          "crates/ty_python_semantic/src/types/narrow.rs",
          "crates/ty_python_semantic/src/types/subscript.rs",
          "crates/ty_python_semantic/src/types/tests.rs"
        ]
      },
      {
        "commit": "6ad38a59c6268796d1ed49af724cbc05a101836a",
        "detail": "Support embedded string literal interpretation",
        "paths": [
          "crates/ruff_db/src/lib.rs",
          "crates/ruff_db/src/parsed.rs",
          "crates/ruff_python_parser/src/lib.rs",
          "crates/ruff_python_parser/src/parser/expression.rs",
          "crates/ruff_python_parser/src/parser/mod.rs",
          "crates/ruff_python_parser/src/parser/options.rs",
          "crates/ruff_python_parser/src/string.rs",
          "crates/ty_python_semantic/src/semantic_model.rs",
          "crates/ty_python_semantic/src/types/infer/builder/suspicious_conditions/diagnostic.rs",
          "crates/ty_python_semantic/src/types/infer/implicit_alias.rs",
          "crates/ty_python_semantic/src/types/string_annotation.rs"
        ]
      }
    ],
    "nextAction": "Compare surviving source with current upstream, classify host-only policy separately, and reproduce each general improvement before preparing a qualified proposal."
  },
  {
    "id": "ty-structural-relations",
    "title": "TypedDict and protocol relations",
    "state": "Requires current-upstream reconciliation",
    "summary": "Check surviving structural relation changes against current TypedDict and protocol behavior.",
    "sources": [
      {
        "commit": "cb54d4b8e0ea88ff5bff0b2b4245ee1c59ba19f9",
        "detail": "Infer closed TypedDict values in protocols",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/typed_dict.md",
          "crates/ty_python_semantic/src/types/class/typed_dict.rs"
        ]
      },
      {
        "commit": "c18d08bf614fac225a18aad33f7e638e2180c1cb",
        "detail": "[ty] Check TypedDict unions with literals",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/typed_dict.md",
          "crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs",
          "crates/ty_python_semantic/src/types/infer/builder/typed_dict.rs"
        ]
      },
      {
        "commit": "8478653dc0f30541ee1790b113c2d18d79b31510",
        "detail": "[ty] Reuse compatible TypedDict union results",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/typed_dict.md",
          "crates/ty_python_semantic/src/types/infer/builder/binary_expressions.rs"
        ]
      },
      {
        "commit": "14518b0b59f746166f55a8f86fb4610f315c8e83",
        "detail": "Preserve bounded TypedDict values in dictionary merges",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/typed_dict.md",
          "crates/ty_python_semantic/src/types/class/typed_dict.rs"
        ]
      }
    ],
    "nextAction": "Compare surviving source with current upstream, classify host-only policy separately, and reproduce each general improvement before preparing a qualified proposal."
  },
  {
    "id": "ty-contextual-callbacks",
    "title": "Contextual lambda and callback inference",
    "state": "Shared-overload diagnostic fix qualified",
    "summary": "Upstream misses a lambda attribute error even when all matching overloads give the parameter int. Candidate aa59eb9 checks once with their shared context and reports the error once; distinct callback-inference requirements remain separate.",
    "sources": [
      {
        "commit": "8532eec7571c63559c6401858047cef4ffb808db",
        "detail": "[ty] Infer lambda positional captures",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/bidirectional.md",
          "crates/ty_python_semantic/resources/mdtest/expression/lambda.md",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/function.rs",
          "crates/ty_python_semantic/src/types/signatures.rs"
        ]
      },
      {
        "commit": "c521d505b8e1000e218ceafe9eb1e45622f7f439",
        "detail": "[ty] Preserve contextual lambda tuple shapes",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/cycle/implicit_instance_attributes.md",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/provided/tests.rs"
        ]
      },
      {
        "commit": "0b5c59dbadbfde1b836cdf4f7c1e82056b4783b2",
        "detail": "Infer lambda defaults with parameter context",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/expression/lambda.md",
          "crates/ty_python_semantic/src/types/infer/builder.rs"
        ]
      },
      {
        "commit": "815d619e2dea9becd7d42c588653118c97971b99",
        "detail": "Infer lambda inputs from callback protocols",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/cycle/basic.md",
          "crates/ty_python_semantic/resources/mdtest/expression/lambda.md",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/infer/builder/function.rs"
        ]
      }
    ],
    "nextAction": "Review the exact shared-overload proposal; reconcile other contextual lambda requirements separately.",
    "evidence": [
      {
        "label": "Native shared-overload diagnostic proposal",
        "url": "https://github.com/tamird/ruff/commit/aa59eb9cf6014801471555316f4d44fb40381428"
      },
      {
        "label": "Focused and broad shared-overload Markdown tests",
        "url": "https://app.buildbuddy.io/invocation/df2f07d9-f081-4d38-8a77-63d58e47de89"
      },
      {
        "label": "Exact final shared-overload qualification",
        "url": "https://app.buildbuddy.io/invocation/8b938484-7d71-44d5-8000-cf18bbfb7177"
      },
      {
        "label": "Focused shared/differing-context and ParamSpec controls",
        "url": "https://app.buildbuddy.io/invocation/c7baf228-a4ed-4ecd-976f-e2a8bc4ba9bd"
      }
    ]
  },
  {
    "id": "ty-return-inference",
    "title": "Source function return inference",
    "state": "Requires current-upstream reconciliation",
    "summary": "Determine which source return-inference refinements remain necessary on current upstream.",
    "sources": [
      {
        "commit": "68824c5e9831b7064734ec042d0c0739c209ebe2",
        "detail": "[ty] Infer unannotated function call results",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/decorators.md",
          "crates/ty_python_semantic/resources/mdtest/function/return_type_inference.md",
          "crates/ty_python_semantic/src/db.rs",
          "crates/ty_python_semantic/src/lib.rs",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/function.rs",
          "crates/ty_python_semantic/src/types/infer.rs",
          "crates/ty_python_semantic/src/types/infer/builder.rs",
          "crates/ty_python_semantic/src/types/method.rs",
          "crates/ty_python_semantic/src/types/provided/tests.rs"
        ]
      }
    ],
    "nextAction": "Compare surviving source with current upstream, classify host-only policy separately, and reproduce each general improvement before preparing a qualified proposal."
  },
  {
    "id": "ty-loop-initial-binding",
    "title": "Relate initial bindings across coordinated loop updates",
    "state": "Old-fork candidate; current-upstream reproduction pending",
    "summary": "certifies_predicate and initial_binding_implies_empty preserve an initial binding when a proven untouched empty list and coordinated assignments rule it out after a loop. This is a bounded tracked proof, not general loop invariant inference.",
    "sources": [
      {
        "commit": "1f5b037531454583e815927916829ac08063bb62",
        "detail": "Relate initial bindings across simple for loops",
        "paths": [
          "crates/ty_python_core/src/builder.rs",
          "crates/ty_python_core/src/definition.rs",
          "crates/ty_python_core/src/lib.rs",
          "crates/ty_python_core/src/reachability_constraints.rs",
          "crates/ty_python_semantic/resources/mdtest/loops/for.md",
          "crates/ty_python_semantic/src/place.rs",
          "crates/ty_python_semantic/src/reachability.rs",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/loop_bindings.rs"
        ]
      }
    ],
    "nextAction": "Reproduce the coordinated-update example on current ty; retain partial-write, allocation-mutation, cycle/query-order and incremental edit negatives from loop_bindings.rs. Compare current loop reachability ownership before porting.",
    "evidence": []
  },
  {
    "id": "ty-attribute-presence",
    "title": "Required intersection members during attribute assignment",
    "state": "Old-fork candidate; current-upstream reproduction pending",
    "summary": "AttributeWriteRequirement::is_definitely_bound lets a required intersection component establish member presence without treating dynamic getters or Any bases as declared storage. AssignmentAttributeWriteEvaluator preserves Final and union diagnostics.",
    "sources": [
      {
        "commit": "fa52c04a810e25fbf4265750f576210797ad94fe",
        "detail": "[ty] Fix missing-attribute intersection warnings",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/diagnostics/attribute_assignment.md",
          "crates/ty_python_semantic/src/types/attribute_write.rs",
          "crates/ty_python_semantic/src/types/infer/builder/attribute_assignment.rs"
        ]
      }
    ],
    "nextAction": "Review the qualified presence fix. The existing intersection-write test caught the false warning and required only removing its obsolete TODO and error expectation.",
    "evidence": []
  },
  {
    "id": "ty-bound-receiver",
    "title": "Preserve the instance while checking specialized method receivers",
    "state": "Old-fork candidate; current-upstream reproduction pending",
    "summary": "SplitBoundMethodReceiver separates the actual instance used for __self__/typing.Self from the signature receiver used to check an alternative of a bounded union. Its call/methods and legacy generic fixtures are old-fork evidence.",
    "sources": [
      {
        "commit": "327e0042634dcbd7d1db5793b7bb0bd0d29d48a8",
        "detail": "[ty] Bind members through union upper bounds",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/call/methods.md",
          "crates/ty_python_semantic/resources/mdtest/generics/legacy/classes.md",
          "crates/ty_python_semantic/resources/mdtest/regression/noninferable_projection_to_terminal.md",
          "crates/ty_python_semantic/resources/mdtest/subscript/typevar.md",
          "crates/ty_python_semantic/src/types.rs",
          "crates/ty_python_semantic/src/types/infer/comparisons.rs",
          "crates/ty_python_semantic/src/types/method.rs"
        ]
      }
    ],
    "nextAction": "Reproduce bound-union receiver, Self and subscript/typevar examples on current ty. Qualify method binding and generic suites and inspect current descriptor/member policy before extracting a proposal.",
    "evidence": []
  },
  {
    "id": "ty-recursive-protocol-materialization",
    "title": "Subtract landed recursive-protocol materialization work",
    "state": "Historical materialization fix already integrated upstream",
    "summary": "Upstream 19cb997763 is an ancestor of the pinned 0f49c308 fork. Ten of eleven historical paths match exactly, and visitor.rs production edits match; residual differences only adapt two fork-only visitor tests to the renamed materialization check.",
    "sources": [
      {
        "commit": "cfe08719485af4506aae4ca1462a1dd13042e09e",
        "detail": "[ty] Avoid expanding recursive protocol materializations (#29026)",
        "paths": [
          "crates/ruff_benchmark/benches/ty.rs",
          "crates/ty_python_semantic/resources/mdtest/generics/legacy/classes.md",
          "crates/ty_python_semantic/resources/mdtest/generics/pep695/classes.md",
          "crates/ty_python_semantic/resources/mdtest/protocols.md",
          "crates/ty_python_semantic/resources/mdtest/type_properties/materialization.md",
          "crates/ty_python_semantic/resources/mdtest/with/async.md",
          "crates/ty_python_semantic/src/types/generics.rs",
          "crates/ty_python_semantic/src/types/infer/tests.rs",
          "crates/ty_python_semantic/src/types/instance.rs",
          "crates/ty_python_semantic/src/types/protocol_class.rs",
          "crates/ty_python_semantic/src/types/visitor.rs"
        ]
      }
    ],
    "nextAction": "Historical #29026 re-extraction is concluded. Keep later independent protocol and visitor changes with their existing owners.",
    "evidence": [
      {
        "label": "Upstream #29026 commit",
        "url": "https://github.com/astral-sh/ruff/commit/19cb997763936be5bd7f3f791965366a99b3989b"
      },
      {
        "label": "Integrated upstream materialization fix",
        "url": "https://github.com/astral-sh/ruff/commit/19cb997763"
      }
    ]
  },
  {
    "id": "ty-vendored-root",
    "title": "List entries at a vendored archive root",
    "state": "Submitted upstream as Ruff #31327",
    "summary": "Approved 7c83ee2 is delivered as ready Ruff #31327. The exact one-file archive-root fix and its upstream failing control, Ruff DB suite and style receipts are recorded on the PR item.",
    "sources": [
      {
        "commit": "17ee6afa71944cbc0f46d652e7e3a78940f9f873",
        "detail": "List root entries in vendored archives",
        "paths": [
          "crates/ruff_db/src/vendored.rs"
        ]
      }
    ],
    "nextAction": "Monitor current-head checks and maintainer feedback on Ruff #31327.",
    "evidence": [
      {
        "label": "Submitted RuffPR #31327",
        "url": "https://github.com/astral-sh/ruff/pull/31327"
      }
    ]
  },
  {
    "id": "ty-guard-call-mapping",
    "title": "Keep TypeIs and TypeGuard targets through argument expansion",
    "state": "Qualified expansion-target proposal awaiting review",
    "summary": "The existing f082af91c9 proposal preserves guard argument mapping across expansions. Its 30-line fixture and 68-line bind.rs change match the historical extraction; live dc095a5 has not added the equivalent mapping.",
    "sources": [
      {
        "commit": "babd7e2affadeb88fd328fd516d43a5e5f232f4c",
        "detail": "[ty] Track guard targets across call expansions",
        "paths": [
          "crates/ty_python_semantic/resources/mdtest/narrow/type_guards.md",
          "crates/ty_python_semantic/src/types/call/bind.rs",
          "crates/ty_python_semantic/src/types/infer/builder/typeguard.rs"
        ]
      }
    ],
    "nextAction": "Use the existing TypeGuard expansion-target review decision. Keep later mixed Boolean-overload work separate.",
    "evidence": [
      {
        "label": "Parent negative expansion-target control",
        "url": "https://app.buildbuddy.io/invocation/0b9c9d9c-14cb-49b7-b248-794dac3b3ba7"
      },
      {
        "label": "Qualified expansion-target candidate",
        "url": "https://app.buildbuddy.io/invocation/244f4e63-c790-4675-adb7-73170385ccf4"
      }
    ]
  },
  {
    "id": "ty-generic-method-target-variables",
    "title": "Reject incompatible payloads behind generic methods",
    "state": "Upstream reproduced; fix not qualified",
    "summary": "Structural comparison accepts Result[str] as Result[int] when a generic first_or method returns its payload or a caller-supplied fallback. The same false acceptance occurs with nested recursive payloads. Direct recursive payload comparison rejects correctly. Baseline and deferred-receiver experiments agree in both generic syntaxes, so this is a separate signature-comparison defect.",
    "sources": [],
    "evidence": [
      {
        "label": "Existing upstream existential-binder proposal",
        "url": "https://github.com/astral-sh/ruff/pull/29027"
      },
      {
        "label": "Earlier higher-rank comparison attempt, closed unmerged",
        "url": "https://github.com/astral-sh/ruff/pull/26638"
      },
      {
        "label": "Related upstream report: generic callable implementations",
        "url": "https://github.com/astral-sh/ty/issues/2924"
      },
      {
        "label": "Related maintainer discussion: generic protocol soundness",
        "url": "https://github.com/astral-sh/ty/issues/2323"
      },
      {
        "label": "Pristine upstream aee01ae4: all four strict regressions fail",
        "url": "https://app.buildbuddy.io/invocation/c9bd6662-24de-4657-a240-8790f755e77b"
      },
      {
        "label": "Baseline and receiver candidate: all 12 causal comparisons",
        "url": "https://app.buildbuddy.io/invocation/66c01da1-5560-4a0c-8a22-54ed5b51477e"
      },
      {
        "label": "Published generic Result and recursive factory definitions",
        "url": "https://github.com/tamird/ruff/blob/f9d7ec289b4b428a8994181d3c117477a8709f03/crates/ty_python_semantic/resources/mdtest/generics/legacy/functions.md#L6310"
      }
    ],
    "nextAction": "Reconcile existing upstream reports #2924 and #2323, binder PR #29027 and the closed higher-rank attempt #26638 before preparing feedback or extracting another binder implementation. Keep the scoped-binder prerequisite under ty-scoped-witness-proofs. Resolve capture avoidance, bounded mapping and complete versus incomplete witness families at the actual decision boundary. Then qualify caller variables, constrained domains and recursive comparisons before requesting Tamir review."
  },
  {
  "id": "ty-fork-reconciliation",
  "title": "Reconcile the entire pinned Ruff fork",
  "state": "Reconciliation in progress",
  "summary": "Published checker source 2a68ef8 retains Ruff 0f49c308. Ten native Sty test targets and all 148 existing corpus cases against eight observed community PR heads pass. The earlier 37 builds and frozen-module corpus run on 68fff58 remain separate. Ruff’s pinned fixture qualification still has 28 known failures; the new upstream review proposals are not part of the integrated checker.",
  "sources": [
    {
      "commit": "352ce32f76a8416551cb72d66dfa4f6d75a7c7e9",
      "detail": "[ty] Accept immediately guarded dictionary reads",
      "paths": [
        "crates/ty_python_semantic/resources/mdtest/narrow/conditionals/in.md",
        "crates/ty_python_semantic/src/types/dictionary.rs",
        "crates/ty_python_semantic/src/types/infer/builder/subscript.rs",
        "crates/ty_python_semantic/src/types/subscript.rs"
      ]
    }
  ],
  "evidence": [
    {
      "label": "All 148 unchanged cases on eight actual PR heads, checker 2a68ef8",
      "url": "https://app.buildbuddy.io/invocation/a98cee85-8b90-44c0-99ea-1919072d6f35"
    },
    {
      "label": "Current Sty pin and qualification",
      "url": "https://github.com/tamird/sty/commit/68fff58b08bf78156ee46835cdd824975973869c"
    },
    {
      "label": "Current Sty: 37 builds, ten tests and real callback CLI controls",
      "url": "https://app.buildbuddy.io/invocation/925d227d-b960-4b0f-9c23-ef541b85c661"
    },
    {
      "label": "Ruff current candidate: three mdtest failures resolved",
      "url": "https://app.buildbuddy.io/invocation/5b7b7489-3d3d-403d-a653-07b0b24ca52d"
    },
    {
      "label": "Current semantic unit retry passes",
      "url": "https://app.buildbuddy.io/invocation/8110599b-9673-47da-b6bb-3f66586be367"
    },
    {
      "label": "All 148 corpus cases on bb64d86f; unchanged frozen inputs",
      "url": "https://app.buildbuddy.io/invocation/e2d0a1dd-4f7d-4545-910b-52cc6a78cc23"
    },
    {
      "label": "Historical Sty bb64d86f and earlier Ruff pin",
      "url": "https://github.com/tamird/sty/commit/bb64d86f857c970d18b73b8255a40106fbf813ce"
    },
    {
      "label": "Historical bb64d86f: all 37 Sty builds",
      "url": "https://app.buildbuddy.io/invocation/8ec9bdba-98e6-4a99-8c16-b315ec60e33e"
    },
    {
      "label": "Historical 0e969b50: 538 fixtures; 31 known failures",
      "url": "https://app.buildbuddy.io/invocation/2d82533e-2403-4ffa-8bbf-bfbec6c7f380"
    },
    {
      "label": "Frozen source audit, subsequent integration and runtime receipts",
      "url": "https://tamird.github.io/sty/ruff-forward-audit.json"
    },
    {
      "label": "Historical 14d05b98 LLVM workflow receipt",
      "url": "https://app.buildbuddy.io/invocation/dd978d27-6ff9-436d-8925-6e9e5afc8737"
    },
    {
      "label": "Bazel rustfmt pinned to Rust 1.100.0",
      "url": "https://github.com/tamird/ruff/commit/928316fb0471779f50fb65f7041c6642bd241ff1"
    },
    {
      "label": "Pinned formatter, ty_format and changed-config hooks on RBE",
      "url": "https://app.buildbuddy.io/invocation/b88fbd58-7aa0-4903-bc8f-03a009f57cce"
    },
    {
      "label": "Frozen source receipt and historical coverage",
      "url": "https://tamird.github.io/sty/ruff-fork-audit.json"
    }
  ],
  "nextAction": "Qualify consequential community changes on the current checker pin; preserve the frozen audit and historical corpus inputs separately from new integration receipts."
}
];

const standaloneProposals = [
{
  "id": "host-buck2-source-reader-qualification",
  "title": "Qualify the Buck2 module source reader",
  "group": "community",
  "repo": "meta/buck2",
  "state": "Remote Cargo qualification awaiting permission",
  "summary": "Automatic approval review blocked the personal BuildBuddy Cargo build for an isolated local 11-line, two-file audit starlark module --source prototype. Source-reader qualification is pending; the record-documentation decision is separate.",
  "sources": [],
  "nextAction": "",
  "evidence": [
    {
      "label": "Native source artifact matches Buck2’s bundled prelude; prototype not qualified",
      "url": "https://app.buildbuddy.io/invocation/5fd82ef7-8396-4c5e-ab9b-9cbc4c44e392"
    },
    {
      "label": "Real caller distinguishes bundled, expanded and stale sources",
      "url": "https://app.buildbuddy.io/invocation/89a68322-0162-4723-9da1-d17fae9057e4"
    }
  ],
  "contributorReview": {
    "kind": "scope",
    "status": "pending",
    "head": "bd4020c1ee686a65241abeffff69714990aff7c2",
    "url": "https://app.buildbuddy.io/invocation/5fd82ef7-8396-4c5e-ab9b-9cbc4c44e392",
    "title": "Allow the personal BuildBuddy Cargo build for Buck2 source-reader qualification?",
    "summary": "Authorize only cargo build --locked -p buck2 on the personal remote worker for the isolated local two-file prototype. Automatic approval review blocked it; no local build or public submission is requested.",
    "body": "May I run `cargo build --locked -p buck2` on the personal BuildBuddy remote worker to qualify the Buck2 source-reader prototype?\n\nAutomatic approval review blocked this remote Cargo build. The prototype adds `audit starlark module --source` in two local files, with 11 added lines. It would let Sty read the module source that Buck2 actually uses instead of relying on a potentially stale expanded external cell. [The native source artifact matches the bundled prelude](https://app.buildbuddy.io/invocation/5fd82ef7-8396-4c5e-ab9b-9cbc4c44e392); building and exercising this source-reader prototype is still pending.\n\nThis permission covers only the two-file patch on local Buck2 base `bd4020c1ee686a65241abeffff69714990aff7c2`:\n\n- `app/buck2_cmd_audit_client/src/starlark/module.rs`\n- `app/buck2_cmd_audit_server/src/starlark/module.rs`\n\nThe isolated `git diff --binary HEAD -- <these two files>` has SHA-256 `a9d59b36f4124dac085236d494ee3f83a661f3b4ccbc81d9049ea9d1329009c9`. Other local Buck2 changes are outside this request. The prototype is local, so there is no public candidate commit link.\n\nThis is separate from the pending record-annotation documentation proposal. It requests no local build, public submission, source publication or merge."
  }
},
{
  "id": "host-configured-toolchain-type",
  "title": "Discover configured toolchain type-to-implementation mapping",
  "group": "bazel",
  "repo": "bazelbuild/bazel",
  "state": "Qualified issue draft awaiting approval",
  "summary": "Toolchain debug output supplies the correct mapping under failed analysis on Bazel 9.3.0. Its selected-platform messages omit consumer label, configuration checksum and execution-group name; cquery’s structured inputs still lack the type association.",
  "sources": [],
  "nextAction": "Review the revised structured-interface question, including the working debug output and its missing configured-consumer identity.",
  "evidence": [
    {
      "label": "Standalone Bazel 9.3.3 fixture and commands",
      "url": "https://app.buildbuddy.io/invocation/a6c65c28-15ec-4553-9381-48c52dccc9e8"
    },
    {
      "label": "Named-group and within-group swap controls",
      "url": "https://app.buildbuddy.io/invocation/d3180dea-d36b-4b51-bb16-82f322c9f44f"
    },
    {
      "label": "Production consumer failure prevents aspect context",
      "url": "https://app.buildbuddy.io/invocation/2ddacba4-dc60-4754-a320-0347ed9927f4"
    },
    {
      "label": "Related label-visibility issue; different missing information",
      "url": "https://github.com/bazelbuild/bazel/issues/19058"
    },
    {
      "label": "Bazel 9.3.0 debug output matches both native registration swaps",
      "url": "https://app.buildbuddy.io/invocation/25229dd7-550d-409b-8c16-b4d0b0fea550"
    },
    {
      "label": "Bazel 9.3.0 fastbuild/opt mappings omit consumer/configuration/group identity",
      "url": "https://app.buildbuddy.io/invocation/8fb3ee37-8f95-479e-8b5c-721332454f80"
    }
  ],
  "contributorReview": {
    "kind": "issue",
    "status": "pending",
    "url": "https://github.com/bazelbuild/bazel/issues/new",
    "title": "Expose configured-consumer toolchain selections through a structured interface",
    "summary": "Approve filing the revised question. Debug output already supplies selections; the request is structured configured-consumer and execution-group identity, not a claim that selection data is unavailable.",
    "body": "Is there a structured interface for the selected toolchain type-to-implementation mapping, keyed by configured consumer and execution group, including when analysis fails? [Sty](https://github.com/tamird/sty) needs it to check `ctx.toolchains[type]` without requiring the consumer to analyze successfully.\n\n`--toolchain_resolution_debug` does provide the mapping: on Bazel 9.3.0, two opposite registration swaps matched the native selected values even under failed analysis ([reproduction](https://app.buildbuddy.io/invocation/25229dd7-550d-409b-8c16-b4d0b0fea550)). In one `--keep_going` build, the same consumer under fastbuild and opt selected opposite assignments on identical target and execution platforms. Both selected-platform messages gave the correct mappings, but omitted the consumer label, configuration checksum and execution-group name ([reproduction](https://app.buildbuddy.io/invocation/8fb3ee37-8f95-479e-8b5c-721332454f80)).\n\nThe [original Bazel 9.3.3 fixture](https://app.buildbuddy.io/invocation/a6c65c28-15ec-4553-9381-48c52dccc9e8) registers two types and two implementations in the default group, then swaps the implementations while keeping registered labels and command flags fixed. The native assignments change, but `cquery --allow_analysis_failures --output=transitions --transitions=lite` and jsonproto's `configuredRuleInput` label/checksum pairs stay identical. Named execution groups do appear in transitions text; the missing association is the type within each group.\n\nAn aspect can inspect a successful consumer, but a failing consumer can emit no aspect report. Can a structured query expose the selected mapping together with the configured-consumer and execution-group identity? [#19058](https://github.com/bazelbuild/bazel/issues/19058) concerns which labels appear in `ruleInputs`; both implementations already appear here.\n\nPrepared with Codex."
  }
},
{
  "id": "host-coverage-argument-availability",
  "title": "Discover caller-sensitive coverage arguments",
  "group": "bazel",
  "repo": "bazelbuild/bazel",
  "state": "Qualified issue draft awaiting approval",
  "summary": "Native coverage permissions depend on the calling module, including after method rebinding; exported metadata omits the restricted argument declarations and availability. The working rules_cc call therefore cannot be described by a blind permissive overload.",
  "sources": [],
  "nextAction": "Review the exact supported-discovery question before filing it on Bazel.",
  "evidence": [
    {
      "label": "Cross-module native permission and exported-signature reproduction",
      "url": "https://app.buildbuddy.io/invocation/e82a43d2-9d29-4ac1-a35d-776811eccc64"
    },
    {
      "label": "Actual rules_cc coverage off/on caller",
      "url": "https://app.buildbuddy.io/invocation/87d2d035-13a9-4638-b49b-9d7e97a91754"
    },
    {
      "label": "Ordinary-workspace private argument controls",
      "url": "https://app.buildbuddy.io/invocation/309c957c-88e6-4748-a1be-68b795ea0c3b"
    }
  ],
  "contributorReview": {
    "kind": "issue",
    "status": "pending",
    "url": "https://github.com/bazelbuild/bazel/issues/new",
    "title": "How can a checker discover which coverage arguments a caller may use?",
    "summary": "Approve filing this caller-sensitive builtin-signature discovery question. Related Stardoc parameter-type issue #21979 and old runtime Gerrit 180476 do not answer it.",
    "body": "I'm working on [Sty](https://github.com/tamird/sty), a type checker for Bazel Starlark. rules_cc passes a nonempty `coverage_environment` to `coverage_common.instrumented_files_info`. In an ordinary `.bzl` rule implementation, Bazel accepts `{}` for that keyword but rejects `{\"A\": \"B\"}` as a private API. Passing the bound method through another module still checks the module that calls it. [rules_cc caller](https://github.com/bazelbuild/rules_cc/blob/3067132bb51bfdbd37844425761ab0eb2a414c04/cc/common/cc_helper.bzl#L1213) · [Bazel reproduction](https://app.buildbuddy.io/invocation/e82a43d2-9d29-4ac1-a35d-776811eccc64)\n\nThe exported builtin signature omits `coverage_environment`, so Sty currently flags the working rules_cc call. Is there a supported way for a checker to ask the selected Bazel version whether that keyword may be nonempty at a given `.bzl` call site?\n\nPrepared with Codex."
  }
},
  {
    "id": "host-native-rule-availability",
    "title": "Discover native rule availability per repository",
    "group": "bazel",
    "repo": "bazelbuild/bazel",
    "state": "Qualified issue draft awaiting approval",
    "summary": "Bazel 9.3.3 resolves native.sh_binary differently with explicit autoloading and between repositories, while build-language metadata remains byte-identical. Sty must keep conservative host behavior until the repository-sensitive answer can be discovered. The existing prelude issue #16150 is distinct; no issue has been filed for this question.",
    "sources": [],
    "nextAction": "Review the exact supported-discovery question and decide whether to file it on Bazel.",
    "evidence": [
      {
        "label": "Minimal Bazel 9.3.3 reproduction",
        "url": "https://app.buildbuddy.io/invocation/2abf67cd-6163-42a7-8b30-920fcdfee9e8"
      },
      {
        "label": "LLVM and rules_shell see different native bindings",
        "url": "https://app.buildbuddy.io/invocation/1af6b439-fb84-4dba-8004-0c156d2dc59a"
      }
    ],
    "contributorReview": {
      "kind": "issue",
      "status": "pending",
      "url": "https://github.com/bazelbuild/bazel/issues/new",
      "title": "How can tools discover which native rules are available in a .bzl file?",
      "summary": "Approve filing this supported-discovery question with the verified minimal reproduction. No upstream issue has been submitted.",
      "body": "Sty (https://github.com/tamird/sty) needs to check `getattr(native, \"sh_binary\", _sh_binary)` in rules_shell. Is there a supported way to ask Bazel whether that name is available in the repository containing the expression?\n\nOn Bazel 9.3.3, a module depending on rules_shell 0.6.1 defines `probe = hasattr(native, \"sh_binary\")` in probe.bzl. Its BUILD file loads `probe` and declares `filegroup(name = \"visible\" if probe else \"absent\")`. `bazel query //:all` reports `//:absent`. Adding `--incompatible_autoload_externally=+sh_binary --noincompatible_disable_autoloads_in_main_repo` gives `//:visible`. The `bazel info build-language` outputs with those same flags are byte-for-byte identical.\n\nIn LLVM with autoloads enabled for the main repository, its .bzl file sees the rule while rules_shell’s .bzl file still selects the fallback. How should a checker get that distinction from Bazel?\n\n[Minimal reproduction](https://app.buildbuddy.io/invocation/2abf67cd-6163-42a7-8b30-920fcdfee9e8) · [Two-repository example](https://app.buildbuddy.io/invocation/1af6b439-fb84-4dba-8004-0c156d2dc59a)\n\nPrepared with Codex."
    }
  },
  {
    "id": "host-rule-factory-attribute-overlay",
    "group": "community",
    "repo": "tamird/sty",
    "title": "Preserve rule inputs through attribute-overlay factories",
    "state": "Qualified source promotion awaiting approval",
    "summary": "A reachable, qualified Sty revision recognizes rules_shell’s literal attribute overlay and fixed positional callback. The latest published checker source is 2a68ef8; automatic approval review held source publication. Repository-sensitive native-rule selection remains distinct.",
    "sources": [],
    "nextAction": "Review the exact qualified source and decide whether to promote it to Sty main.",
    "evidence": [
      {
        "label": "Qualified source; not canonical main",
        "url": "https://github.com/tamird/sty/commit/be2fb680853ff5367c99f660b6d06caa6dece109"
      },
      {
        "label": "Ten native Sty test targets",
        "url": "https://app.buildbuddy.io/invocation/7489a846-bc6e-471d-a65b-ea252d7263bc"
      },
      {
        "label": "Real LLVM fallback positive and negative caller controls",
        "url": "https://app.buildbuddy.io/invocation/230baf22-2e5a-47d8-a17f-68b994c10a9e"
      }
    ],
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "be2fb680853ff5367c99f660b6d06caa6dece109",
      "baseHead": "2a68ef824732311b8d58862939e8343a6b698034",
      "url": "https://github.com/tamird/sty/commit/be2fb680853ff5367c99f660b6d06caa6dece109",
      "title": "Promote qualified rule-factory inference to Sty",
      "summary": "Approve promoting the qualified attribute-overlay factory change to Sty main. Native-rule selection remains a separate host question.",
      "body": "Approve promoting [be2fb6808](https://github.com/tamird/sty/commit/be2fb680853ff5367c99f660b6d06caa6dece109) onto Sty main? The latest published checker source is [2a68ef824](https://github.com/tamird/sty/commit/2a68ef824732311b8d58862939e8343a6b698034); this source change is qualified on a separate review ref and has not been promoted.\n\nThe change recognizes a rule factory whose attribute dictionary is a literal overlaid with caller attributes, as in rules_shell. It preserves right-hand overrides and accepts the fixed implementation callback passed positionally. Fresh-dictionary and alias checks keep this inference bounded when wrapper code could mutate an input. This lets Sty reject an integer `srcs` value through the explicitly selected rules_shell fallback, including a wrapper with toolchains supplied by a parameter.\n\n[All ten native Sty test targets pass](https://app.buildbuddy.io/invocation/7489a846-bc6e-471d-a65b-ea252d7263bc). [The real LLVM caller probe](https://app.buildbuddy.io/invocation/230baf22-2e5a-47d8-a17f-68b994c10a9e) accepts the explicit fallback's valid call and rejects integer `srcs`. Choosing between that fallback and `native.sh_binary` is a separate repository-sensitive host question; this change does not hard-code that choice.\n\nAutomatic approval review rejected the main push and requested exact user authorization. This decision requests Tamir's approval for this exact qualified source; the tracker publication does not include it.\n\n`git diff 2a68ef824732311b8d58862939e8343a6b698034..be2fb680853ff5367c99f660b6d06caa6dece109`\n\n```diff\ndiff --git a/crates/starpls_ide/src/ty/context.rs b/crates/starpls_ide/src/ty/context.rs\nindex 20cb5fc..3dc5a15 100644\n--- a/crates/starpls_ide/src/ty/context.rs\n+++ b/crates/starpls_ide/src/ty/context.rs\n@@ -150,7 +150,7 @@ fn constructor<'db>(\n     Some((\n         summary.native,\n         BuiltinFunction::Rule { repository: false },\n-        summary.implementation.clone(),\n+        summary.implementation.clone()?,\n     ))\n }\n \n@@ -3771,14 +3771,22 @@ example_test(name=\"missing\")\n     fn rule_factory_merges_keyword_attributes_into_a_fresh_caller_mapping() {\n         let factory = r#\"def make(cb, attrs={}):\n     return rule(implementation=cb, attrs=dict(attrs, subject=attr.label(mandatory=True)), test=True)\n+def fixed(ctx): return []\n+def shell(extra_attrs={}, **kwargs):\n+    return rule(fixed, attrs={\"srcs\": attr.label_list()} | extra_attrs, toolchains=[config_common.toolchain_type(\"//:sh\", mandatory=False)], **kwargs)\n def leaking(cb, attrs, clear):\n     return rule(implementation=cb, attrs=dict(attrs, fixed=clear(attrs)))\n def aliases(cb, attrs, clear):\n     return rule(implementation=cb, attrs=dict(attrs, fixed=clear()))\n-api = struct(make=make, leaking=leaking, aliases=aliases)\n+api = struct(make=make, shell=shell, leaking=leaking, aliases=aliases)\n \"#;\n         let source = r#\"load(\"factory.bzl\", \"api\")\n def impl(ctx): return []\n+binary = api.shell(executable=True)\n+binary(name=\"valid\", srcs=[\":ok\"])\n+binary(name=\"bad_srcs\", srcs=42)\n+overridden = api.shell({\"srcs\": attr.int()})\n+overridden(name=\"overridden\", srcs=42)\n target = api.make(impl, {\"subject\": attr.int(), \"text\": attr.string(mandatory=True)})\n target(name=\"ok\", subject=\":src\", text=\"hello\", timeout=\"short\")\n target(name=\"bad_subject\", subject=42, text=\"hello\")\n@@ -3816,6 +3824,7 @@ aliased(name=\"ok\", fixed=\"yes\")\n                 .map(|(_, id, text)| (id, text))\n                 .collect::<Vec<_>>(),\n             [\n+                (\"invalid-argument-type\", \"srcs=42\"),\n                 (\"invalid-argument-type\", \"subject=42\"),\n                 (\"invalid-argument-type\", \"text=42\"),\n                 (\ndiff --git a/crates/starpls_ide/src/ty/forwarded_rule.rs b/crates/starpls_ide/src/ty/forwarded_rule.rs\nindex 67bbc58..eefecb2 100644\n--- a/crates/starpls_ide/src/ty/forwarded_rule.rs\n+++ b/crates/starpls_ide/src/ty/forwarded_rule.rs\n@@ -78,13 +78,14 @@ fn sequence_operands<'a>(\n #[derive(Clone, Debug, PartialEq, Eq, salsa::SalsaValue)]\n enum ExtraAttributes<'db> {\n     Frozen(Name),\n+    LiteralLeft(DictionaryItems<'db>),\n     Keywords(DictionaryItems<'db>),\n }\n \n #[derive(Clone, Debug, PartialEq, Eq, salsa::SalsaValue)]\n pub(super) struct ForwardedRule<'db> {\n     pub(super) native: Definition<'db>,\n-    pub(super) implementation: Name,\n+    pub(super) implementation: Option<Name>,\n     native_type: Type<'db>,\n     supplied: Box<[Name]>,\n     attrs: Name,\n@@ -132,9 +133,6 @@ pub(super) fn definition<'db>(\n     }\n     let returned = result.value.as_deref()?;\n     let call = returned.as_call_expr()?;\n-    if !call.arguments.args.is_empty() {\n-        return None;\n-    }\n     let parameter = |expr: &Expr| {\n         let name = &expr.as_name_expr()?.id;\n         function\n@@ -142,7 +140,6 @@ pub(super) fn definition<'db>(\n             .iter_non_variadic_params()\n             .find(|p| p.parameter.name.id == *name)\n     };\n-    let implementation = parameter(&call.arguments.find_keyword(\"implementation\")?.value)?;\n     let model = SemanticModel::new(db, file);\n     let scope = model.scope(call.into())?.to_scope_id(db, file);\n     let name = &call.func.as_name_expr()?.id;\n@@ -163,36 +160,55 @@ pub(super) fn definition<'db>(\n     ) {\n         return None;\n     }\n+    let implementation = match (\n+        call.arguments.args.as_ref(),\n+        call.arguments.find_keyword(\"implementation\"),\n+    ) {\n+        ([], Some(keyword)) => &keyword.value,\n+        ([positional], None) => positional,\n+        _ => return None,\n+    };\n+    let implementation = if let Some(param) = parameter(implementation) {\n+        Some(param.parameter.name.id.clone())\n+    } else {\n+        implementation.as_name_expr()?;\n+        let Type::FunctionLiteral(_) = implementation.inferred_type(&model)? else {\n+            return None;\n+        };\n+        None\n+    };\n     let attrs = &call.arguments.find_keyword(\"attrs\")?.value;\n-    let (attrs, extra) = match attrs {\n+    let (operand, extra) = match attrs {\n         Expr::BinOp(union) => {\n             if union.op != Operator::BitOr {\n                 return None;\n             }\n-            let left = parameter(&union.left)?;\n-            let name = &union.right.as_name_expr()?.id;\n-            if place_table(db, scope)\n-                .symbol_by_name(name)\n-                .is_some_and(|s| s.is_bound() || s.is_declared())\n-            {\n-                return None;\n+            if union.left.is_dict_expr() {\n+                let entries = model.dictionary_items(&union.left)?;\n+                (\n+                    union.right.as_ref(),\n+                    Some(ExtraAttributes::LiteralLeft(entries)),\n+                )\n+            } else {\n+                let name = &union.right.as_name_expr()?.id;\n+                if place_table(db, scope)\n+                    .symbol_by_name(name)\n+                    .is_some_and(|s| s.is_bound() || s.is_declared())\n+                {\n+                    return None;\n+                }\n+                (\n+                    union.left.as_ref(),\n+                    Some(ExtraAttributes::Frozen(name.clone())),\n+                )\n             }\n-            (left, Some(ExtraAttributes::Frozen(name.clone())))\n         }\n         Expr::Call(copy) => {\n             let [original] = copy.arguments.args.as_ref() else {\n                 return None;\n             };\n-            let attrs = parameter(original)?;\n             let builtin = model.builtin_type(\"dict\", BuiltinUsage::Runtime)?;\n-            if copy.func.inferred_type(&model)? != builtin\n-                || any_over_expr(returned, |expr| {\n-                    expr.range() != original.range()\n-                        && expr\n-                            .as_name_expr()\n-                            .is_some_and(|n| n.id == attrs.parameter.name.id)\n-                })\n-            {\n+            if copy.func.inferred_type(&model)? != builtin {\n                 return None;\n             }\n             let mut fixed = super::context::empty_mapping();\n@@ -210,11 +226,28 @@ pub(super) fn definition<'db>(\n                     })\n                 })\n                 .collect::<Option<_>>()?;\n-            (attrs, Some(ExtraAttributes::Keywords(fixed)))\n+            (original, Some(ExtraAttributes::Keywords(fixed)))\n         }\n-        expr => (parameter(expr)?, None),\n+        expr => (expr, None),\n     };\n-    if attrs.parameter.name == implementation.parameter.name {\n+    let attrs = parameter(operand)?;\n+    let copied = matches!(\n+        extra,\n+        Some(ExtraAttributes::Keywords(_) | ExtraAttributes::LiteralLeft(_))\n+    );\n+    // Calls in the wrapper may mutate the argument before its keys are copied. Only\n+    // use its shape when the copy is the wrapper's sole reference to the parameter.\n+    if copied\n+        && any_over_expr(returned, |expr| {\n+            expr.range() != operand.range()\n+                && expr\n+                    .as_name_expr()\n+                    .is_some_and(|n| n.id == attrs.parameter.name.id)\n+        })\n+    {\n+        return None;\n+    }\n+    if implementation.as_ref() == Some(&attrs.parameter.name.id) {\n         return None;\n     }\n     let mut variadic = None;\n@@ -223,11 +256,13 @@ pub(super) fn definition<'db>(\n     for keyword in &call.arguments.keywords {\n         match keyword.arg.as_ref().map(|arg| arg.as_str()) {\n             Some(\"implementation\" | \"attrs\") => {}\n-            Some(\"fragments\" | \"toolchains\") => {\n+            // Options may run code before rule() receives the attributes. Require\n+            // inert evaluation when the caller could have an alias to its mapping.\n+            Some(\"fragments\" | \"toolchains\") if !copied => {\n                 sequence_operands(&keyword.value, false, &mut operand_names)?\n             }\n             Some(_) => {\n-                if !matches!(extra, Some(ExtraAttributes::Keywords(_))) {\n+                if !copied {\n                     return None;\n                 }\n                 let name = keyword.arg.as_ref()?;\n@@ -253,7 +288,8 @@ pub(super) fn definition<'db>(\n         return None;\n     }\n     let mut sequence_parameters = Vec::new();\n-    let mut requires_load = extra.is_some();\n+    // A fixed callback refers to the wrapper module's global at invocation time.\n+    let mut requires_load = extra.is_some() || implementation.is_none();\n     for name in operand_names {\n         if let Some(param) = function\n             .parameters\n@@ -318,11 +354,17 @@ pub(super) fn definition<'db>(\n         requires_load,\n         supplied: call\n             .arguments\n-            .keywords\n+            .args\n             .iter()\n-            .filter_map(|keyword| keyword.arg.as_ref().map(|name| name.id.clone()))\n+            .map(|_| Name::new(\"implementation\"))\n+            .chain(\n+                call.arguments\n+                    .keywords\n+                    .iter()\n+                    .filter_map(|keyword| keyword.arg.as_ref().map(|name| name.id.clone())),\n+            )\n             .collect(),\n-        implementation: implementation.parameter.name.id.clone(),\n+        implementation,\n         attrs: attrs.parameter.name.id.clone(),\n         empty_default: attrs\n             .default\n@@ -413,11 +455,11 @@ impl<'a, 'db> BoundRule<'a, 'db> {\n         }\n         let mut attrs = match call.argument(forwarder.attrs.as_str()) {\n             CheckedArgument::Value { expression, ty: _ } => {\n-                // Fixed keyword expressions may call arbitrary code. A new dictionary\n-                // literal has no earlier aliases, and the wrapper reads it only as\n-                // the first input to dict(). Its keys survive until that copy.\n-                if matches!(forwarder.extra, Some(ExtraAttributes::Keywords(_)))\n-                    && !expression.is_some_and(Expr::is_dict_expr)\n+                // A fresh dictionary has no aliases that wrapper code could mutate before the copy.\n+                if matches!(\n+                    forwarder.extra,\n+                    Some(ExtraAttributes::Keywords(_) | ExtraAttributes::LiteralLeft(_))\n+                ) && !expression.is_some_and(Expr::is_dict_expr)\n                 {\n                     return None;\n                 }\n@@ -463,21 +505,31 @@ impl<'a, 'db> BoundRule<'a, 'db> {\n         }\n         let extra = match &forwarder.extra {\n             Some(spec) => {\n-                let extra = match spec {\n+                let mut extra = match spec {\n                     ExtraAttributes::Frozen(name) => {\n                         SemanticModel::new(db, owner).frozen_export_dictionary_items(name)?\n                     }\n-                    ExtraAttributes::Keywords(items) => (owner, items.clone()),\n+                    ExtraAttributes::LiteralLeft(items) | ExtraAttributes::Keywords(items) => {\n+                        (owner, items.clone())\n+                    }\n                 };\n                 if ![&attrs, &extra.1].into_iter().all(|mapping| {\n                     mapping.is_complete() && mapping.items.iter().all(|item| item.is_required())\n                 }) {\n                     return None;\n                 }\n-                let mut items = attrs.items.into_vec();\n-                items.retain(|item| !extra.1.items.iter().any(|other| other.name == item.name));\n-                items.extend(extra.1.items.iter().cloned());\n-                attrs.items = items.into_boxed_slice();\n+                if matches!(spec, ExtraAttributes::LiteralLeft(_)) {\n+                    // Keep definition locations only for fields the caller didn't replace.\n+                    extra.1.items = IntoIterator::into_iter(extra.1.items)\n+                        .filter(|item| !attrs.items.iter().any(|other| other.name == item.name))\n+                        .collect();\n+                    attrs.items = extra.1.items.iter().cloned().chain(attrs.items).collect();\n+                } else {\n+                    attrs.items = IntoIterator::into_iter(attrs.items)\n+                        .filter(|item| !extra.1.items.iter().any(|other| other.name == item.name))\n+                        .chain(extra.1.items.iter().cloned())\n+                        .collect();\n+                }\n                 attrs.first_entry = DictionaryFirstEntry::Unknown;\n                 Some(extra)\n             }\n```\n"
    }
  },
  {
    "id": "community-runfiles-archived-1040",
    "title": "Repair the pinned Form 1040 example download",
    "group": "community",
    "repo": "bazel-contrib/rules_runfiles_group",
    "state": "Qualified separate upstream proposal",
    "summary": "A one-line archived URL fix retains the pinned PDF digest and passes all 28 example tests on Bazel 9.3.3/RBE. Submission would be a separate upstream PR, independent of #23. No repair has been submitted.",
    "sources": [],
    "nextAction": "Review the exact one-line fix and decide whether to open its separate upstream PR.",
    "evidence": [
      {
        "label": "Exact one-line native commit",
        "url": "https://github.com/tamird/rules_runfiles_group/commit/4d5b74c7aa2def7af0a14e4e76f2d8b42ac7fff7"
      },
      {
        "label": "All 28 example tests on Bazel 9.3.3/RBE",
        "url": "https://app.buildbuddy.io/invocation/0cafed2f-d524-4e2e-a63a-d5b40786f455"
      }
    ],
    "contributorReview": {
      "kind": "proposal",
      "status": "pending",
      "head": "4d5b74c7aa2def7af0a14e4e76f2d8b42ac7fff7",
      "baseHead": "064cc81704624ca903d9a0e871a04c2dde3ceae9",
      "url": "https://github.com/tamird/rules_runfiles_group/commit/4d5b74c7aa2def7af0a14e4e76f2d8b42ac7fff7",
      "title": "Submit the archived Form 1040 example fix",
      "summary": "Approve opening a separate upstream PR for the one-line URL repair, with unchanged digest. This is independent of the #23 type-contract contribution.",
      "body": "Approve opening a separate upstream PR in [bazel-contrib/rules_runfiles_group](https://github.com/bazel-contrib/rules_runfiles_group) for [4d5b74c7a](https://github.com/tamird/rules_runfiles_group/commit/4d5b74c7aa2def7af0a14e4e76f2d8b42ac7fff7)? This repairs the example download independently of #23's type-contract work. Its parent is `064cc8170`; no repair PR has been opened.\n\nThe one-line change replaces the rolling `https://www.irs.gov/pub/irs-pdf/f1040.pdf` URL with `https://www.irs.gov/pub/irs-prior/f1040--2025.pdf`. The integrity digest is unchanged: the example continues to use the same pinned 2025 PDF. The rolling URL rotated, causing the five observed hosted test-matrix failures on #23.\n\n[All 28 example tests pass on Bazel 9.3.3/RBE](https://app.buildbuddy.io/invocation/0cafed2f-d524-4e2e-a63a-d5b40786f455). That qualification covers the separate URL fix; #23's hosted matrix has not been rerun with it. Public PRs were reconciled and no existing Form 1040 repair was found.\n"
    }
  }
];

export const tyWork = [...reviewedTyWork, ...solverInventory.tasks, ...standaloneProposals];

export const inventory = {
  "pinnedFork": "0f49c308066462ef8d97c0f6d9146b8b5a4c4ec9",
  "forkBase": "75fabee2e0a069b6bf5a1af4226025afa0324fa5",
  "upstreamAudited": "75fabee2e0a069b6bf5a1af4226025afa0324fa5",
  "divergentCommits": 63,
  "userAuthoredCommits": 63,
  "upstreamAuthoredPicks": 0,
  "status": "Published checker source 680abd0 integrates qualified provider storage source 3fee40d. Ten native targets and matched adopter checks pass; the 148-case corpus receipt remains historical on 2a68ef8. Frozen-module qualification on 68fff58 remains separate, as do individual project workflow/CI results. Qualified be2fb68 factory inference is still held for source-promotion approval; Ruff remains pinned to 0f49c308 and separate upstream proposals are not integrated.",
  "reviewedCandidate": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
  "reviewedBase": "6b5b5eca948c05261a3909e78133884cd9e61c9e",
  "sourceReviewComplete": false,
  "sourceReview": {
    "candidate": "dfe98a7daef8d3e8076f20e55ece2f4a98769331",
    "base": "6b5b5eca948c05261a3909e78133884cd9e61c9e",
    "changedPaths": 231,
    "runtimePathsWithSourceRecords": 142,
    "solverHunksAttributed": 939,
    "solverReviewUnits": 169,
    "forwardCandidate": "07a4f30c36d8f27455d2785f9abef566e0bf3641",
    "forwardBase": "75fabee2e0a069b6bf5a1af4226025afa0324fa5",
    "url": "https://tamird.github.io/sty/ruff-source-audit.json",
    "qualified": false,
    "forwardNetPaths": 316,
    "forwardRustSourcePaths": 155,
    "forwardAttributedRustPaths": 59,
    "forwardHunks": 455,
    "forwardProducerFamilies": 20
  },
  "scope": "All 17 user-authored Bazel typing issues have dated GitHub receipts. Ruff's frozen source audit and forward reconciliation enumerate surviving mechanisms; reduced upstream reproductions, runtime qualification and remaining overlap review are incomplete. Historical commit counts and source review units are not pending PR counts.",
  "qualification": "Every new upstream proposal needs a current-upstream reproduction, focused negative/positive cases, relevant full qualification and Tamir approval. Existing merged templates, in-review PRs, host extension design and remaining Python fixes are distinct.",
  "historicalGitInventory": {
    "pinnedFork": "352ce32f76a8416551cb72d66dfa4f6d75a7c7e9",
    "forkBase": "d63450150b",
    "upstreamAudited": "aa46aae607",
    "divergentCommits": 495,
    "userAuthoredCommits": 483,
    "upstreamAuthoredPicks": 12
  },
  "publishedRuffCheckpoint": {
    "revision": "0e969b50554a3c21060d7f77e3ecdaa6b1c5a28e",
    "sourceRevision": "0e969b50554a3c21060d7f77e3ecdaa6b1c5a28e",
    "url": "https://github.com/tamird/ruff/commit/0e969b50554a3c21060d7f77e3ecdaa6b1c5a28e",
    "selectedTestsURL": "https://app.buildbuddy.io/invocation/2d82533e-2403-4ffa-8bbf-bfbec6c7f380",
    "testScope": "Core, semantic and IDE unit targets, formatting, strict Clippy and Markdown inventory pass. Of 538 Markdown fixtures, 507 pass; all 31 full failure bodies match the published parent 928316fb. The six other targets are separate from the fixture census. No separate canonical-hook run is claimed.",
    "fullMarkdownQualified": false,
    "styIntegrationQualified": true,
    "markdownResults": {
      "revision": "0e969b50554a3c21060d7f77e3ecdaa6b1c5a28e",
      "fixtures": 538,
      "passed": 507,
      "failed": 31,
      "compiledHarnesses": 1,
      "url": "https://app.buildbuddy.io/invocation/2d82533e-2403-4ffa-8bbf-bfbec6c7f380",
      "historical": false,
      "runtimeParent": "928316fb0471779f50fb65f7041c6642bd241ff1",
      "identicalFullFailureBodies": 31,
      "improvedFailureBodies": 0,
      "newFailedFiles": 0,
      "resolvedFailedFiles": 0,
      "inventoryActionExcludedFromAggregate": true,
      "otherTargetsPassed": 6,
      "parentURL": "https://app.buildbuddy.io/invocation/bf706464-758f-4e6b-a802-1a3942877ddf"
    },
    "previousMarkdownResults": {
      "revision": "07a4f30c36d8f27455d2785f9abef566e0bf3641",
      "fixtures": 538,
      "passed": 507,
      "failed": 31,
      "compiledHarnesses": 1,
      "url": "https://app.buildbuddy.io/invocation/43ad4d02-b014-4606-b1e5-35fdc81f700a",
      "historical": true,
      "runtimeParent": "940e9c43b2fff543b344863986159b3fda11ae46",
      "identicalFullFailureBodies": 31,
      "improvedFailureBodies": 0,
      "newFailedFiles": 0,
      "resolvedFailedFiles": 0,
      "inventoryActionExcludedFromAggregate": true
    }
  },
  "currentSty": {
    "revision": "680abd0c46a7a3352ba5b4da0acecb9ad03942b1",
    "url": "https://github.com/tamird/sty/commit/680abd0c46a7a3352ba5b4da0acecb9ad03942b1",
    "ruffRevision": "0f49c308066462ef8d97c0f6d9146b8b5a4c4ec9",
    "testScope": "Ten native Sty targets pass on exact qualified source 3fee40d; main 680abd0 has identical product source and preserves current tracker commits. Matched rules_cc/rules_rs strict and advisory comparisons and the released-Skylib with_cfg actions pass. The 148-case corpus receipt belongs to 2a68ef8, not this revision.",
    "testsURL": "https://app.buildbuddy.io/invocation/33ae64ed-ee6c-4d18-a96f-cba4bfe940f2",
    "frozenBuildURL": "https://app.buildbuddy.io/invocation/925d227d-b960-4b0f-9c23-ef541b85c661",
    "communityWorkflowExecutionsPlanned": 20,
    "communityRefreshPublished": false,
    "runtimeCorpusQualified": false,
    "fullRuffMarkdownQualified": false,
    "communityQualification": {
      "revision": "14d05b98238e2c0bf7773c81bbeb209861a7145b",
      "planned": 20,
      "executed": 20,
      "strictZeroErrorPasses": 11,
      "advisoryCompletions": 6,
      "failures": 3,
      "requiredSkipped": 0,
      "published": true,
      "scope": "All 20 checks execute with complete coverage and exact source snapshots, identical in outcome, coverage and inputs to 43d26607. Apple retains two toolchain-field errors; LLVM retains 31 released-example and 26 proposed-types errors. RBE native tests pass. rules_rs has zero formatting differences and 148 inherited formatter warnings (exit 1). All eight qualified workflow refreshes are published; current GitHub CI and review status is recorded separately.",
      "assembledFromLatestProjectRuns": true,
      "publishedProjects": [
        "bazel-skylib",
        "bazel_features",
        "rules_runfiles_group",
        "rules_cc",
        "rules_rs",
        "with_cfg.bzl",
        "apple_support",
        "hermetic-llvm"
      ],
      "remainingProjects": 0,
      "historicalForCurrentSty": true,
      "currentRevisionPending": true,
      "readyProjects": [
        "bazel-skylib",
        "bazel_features",
        "rules_runfiles_group",
        "rules_cc",
        "rules_rs",
        "with_cfg.bzl"
      ],
      "repairProjects": 2,
      "publicationBlocker": null
    },
    "defaultCorpusManifestCurrent": true,
    "corpusQualification": {
      "revision": "14d05b98238e2c0bf7773c81bbeb209861a7145b",
      "passed": 148,
      "failed": 0,
      "manifestPublished": true,
      "inputsPublished": true,
      "fixtureChanges": 0,
      "scope": "All 148 actual cases pass on Sty 14d05b98 with zero fixture changes. All eight artifact hashes and exact source plans are verified; the existing published corpus manifest and source commits are unchanged.",
      "projects": [
        {
          "project": "bazel_features",
          "sourceCommit": "657a891ce2224a999dcc766c4acaa0ed328c9dcc",
          "casesPassed": 3,
          "url": "https://app.buildbuddy.io/invocation/01cb2b3f-1ded-4f99-a55e-2fcc1a34169f",
          "artifactSHA256": "913af95905d131c265196c8e40ff716a976db7ff0be04f87c267f3577c60e321"
        },
        {
          "project": "rules_cc",
          "sourceCommit": "a8ab72427b395721342468c8d64ab14e44482983",
          "casesPassed": 7,
          "url": "https://app.buildbuddy.io/invocation/b5565378-45f7-4754-93e6-59565255ace2",
          "artifactSHA256": "6689476894d5f68a9c438968271ab714330623ec34d92486e4fb74b2efe0a08b"
        },
        {
          "project": "bazel-skylib",
          "sourceCommit": "903bcc4b5175b7dff751c4ed8f4fecce84634fe4",
          "casesPassed": 8,
          "url": "https://app.buildbuddy.io/invocation/a0b59233-7311-4d33-a681-aec6a4ce224a",
          "artifactSHA256": "13ce054ad2014ba7efbb4019832cd6932812fb1ccedbf7713ab37c6b42abc78f"
        },
        {
          "project": "rules_rs",
          "sourceCommit": "fa5b73e2ac1c77470c52e2776034a314803a8029",
          "casesPassed": 6,
          "url": "https://app.buildbuddy.io/invocation/c78be14d-ea22-41f6-b91a-6edd652ab041",
          "artifactSHA256": "9692d49894bd171c6a18a222729b65c4813870efbb1a8544d8e3fb8f99d442c2"
        },
        {
          "project": "rules_runfiles_group",
          "sourceCommit": "0501509db0839f5dff9f743d6fc4f45c9c2656ea",
          "casesPassed": 14,
          "url": "https://app.buildbuddy.io/invocation/87a5a0d6-b6a3-4a8c-ad18-153f321c70b5",
          "artifactSHA256": "232f9502bfa361222da35b6addca60603d7de06f308fc97365ad7f496fae7854"
        },
        {
          "project": "apple_support",
          "sourceCommit": "ec0fb009f2e2ddd0199365f6600d28c598d386c9",
          "casesPassed": 11,
          "url": "https://app.buildbuddy.io/invocation/ad927792-8987-4859-8bc4-267e58e8b785",
          "artifactSHA256": "b87c3df1b4d5279f33d1ecfef009b8af291e74890ce50133afcce5f39aa1ead4"
        },
        {
          "project": "hermetic-llvm",
          "sourceCommit": "dd08026d84b8fc4756d7d682858826ef27702fff",
          "casesPassed": 18,
          "url": "https://app.buildbuddy.io/invocation/24af6077-99eb-4a70-94b7-092a15867638",
          "artifactSHA256": "8123846ac9c373c8ce4c07400873f3d9735a3a6f971d660080f06edb23b0bffb"
        },
        {
          "project": "with_cfg.bzl",
          "sourceCommit": "cace8639b445a96301d6f010d628fb862504665e",
          "casesPassed": 81,
          "url": "https://app.buildbuddy.io/invocation/acc3376f-a0f7-4900-8207-3a0bf7e7093e",
          "artifactSHA256": "33b45fff3e10f3bafabeaa6bf3e0342ee9d4fd9d141c72106f9ea332f376ee68"
        }
      ],
      "historicalForCurrentSty": true,
      "currentRevisionPending": true,
      "currentReceipt": {
        "revision": "2a68ef824732311b8d58862939e8343a6b698034",
        "passed": 148,
        "failed": 0,
        "elapsedSeconds": 509.404,
        "fixtureChanges": 0,
        "inputKind": "eight-observed-pr-heads",
        "modules": [
          {
            "repo": "bazelbuild/bazel-skylib",
            "number": 641,
            "sourceCommit": "72653c47516d08d74c05df23288b0d478b7e55d5"
          },
          {
            "repo": "bazelbuild/rules_cc",
            "number": 940,
            "sourceCommit": "370815600228a45d71ee2509222ad24b298a45cb"
          },
          {
            "repo": "hermeticbuild/hermetic-llvm",
            "number": 835,
            "sourceCommit": "cfe15581d127f92e1bcd5582c6b62497217915cd"
          },
          {
            "repo": "bazelbuild/apple_support",
            "number": 668,
            "sourceCommit": "7173262d16db41fe32577f6add2d1826541e7768"
          },
          {
            "repo": "fmeum/with_cfg.bzl",
            "number": 269,
            "sourceCommit": "406c151afa58f0819383c5b71a8ffaf917794363"
          },
          {
            "repo": "bazel-contrib/rules_runfiles_group",
            "number": 23,
            "sourceCommit": "29da5d14f03de50f72c0e7323574912bb865b882"
          },
          {
            "repo": "hermeticbuild/rules_rs",
            "number": 306,
            "sourceCommit": "72266f6c6763c08ec4dca4be602f70e5141fe038"
          },
          {
            "repo": "bazel-contrib/bazel_features",
            "number": 158,
            "sourceCommit": "3e73d9226aa2989eed66e54ab412b2a2a9991426"
          }
        ],
        "url": "https://app.buildbuddy.io/invocation/a98cee85-8b90-44c0-99ea-1919072d6f35",
        "scope": "All 148 existing cases pass against the eight actual PR heads listed here. Only eight input revisions were substituted in the remote manifest; cases, fixtures and expected lines were unchanged. This is a corpus qualification, not evidence that all project CI workflows pass."
      },
      "frozenModulesReceipt": {
        "revision": "68fff58b08bf78156ee46835cdd824975973869c",
        "passed": 148,
        "failed": 0,
        "fixtureChanges": 0,
        "url": "https://app.buildbuddy.io/invocation/c6e3cec4-87dc-4469-be0d-f5670773117e",
        "scope": "All 148 cases across eight pinned modules pass in the canonical Bazel corpus with unchanged manifest and expectations from bb64d86f. Archived per-case artifacts keep their original revision and dates."
      }
    },
    "frozenBuildRevision": "68fff58b08bf78156ee46835cdd824975973869c",
    "sourceRevision": "3fee40ddce614d92a8733c14e50470d190e8290c"
  },
  "latestUpstream": {
    "revision": "75fabee2e0a069b6bf5a1af4226025afa0324fa5",
    "observedOn": "2026-11-21",
    "rebasePending": false,
    "pendingChanges": [],
    "scope": "The 14 recorded merged upstream changes are inherited by public Ruff 07a4f30c on official 75fabee2. The native and Sty integration gates pass; 31 preexisting Ruff Markdown fixtures remain failures. Source accounting remains separate from runtime qualification.",
    "integratedChanges": [
      {
        "number": 30641,
        "area": "TypedDict literal candidate filtering",
        "url": "https://github.com/astral-sh/ruff/pull/30641"
      },
      {
        "number": 30650,
        "area": "Solver path-cache keys and constraint support",
        "url": "https://github.com/astral-sh/ruff/pull/30650"
      },
      {
        "number": 30646,
        "area": "Legacy namespace source-scan cache",
        "url": "https://github.com/astral-sh/ruff/pull/30646"
      },
      {
        "number": 30658,
        "area": "[ty] Skip impossible coverage checks in constraint diagrams (#30658)",
        "url": "https://github.com/astral-sh/ruff/pull/30658",
        "commit": "f29d832189bb5eeeabb0898c823aa4a7e42e2ba6"
      },
      {
        "number": 30643,
        "area": "[ty] Reuse unchanged specializations during cycle recovery (#30643)",
        "url": "https://github.com/astral-sh/ruff/pull/30643",
        "commit": "31cfa858b944e879929aeb63dcadf95faeffb286"
      },
      {
        "number": 30700,
        "area": "[ty] Skip prefix checks when no outer scope can bind a member (#30700)",
        "url": "https://github.com/astral-sh/ruff/pull/30700",
        "commit": "cb79f61f9f3d1eeb13833d05ad42c602cee123af"
      },
      {
        "number": 30668,
        "area": "[ty] Defer semantic indexing until `__all__` analysis needs an expression type (#30668)",
        "url": "https://github.com/astral-sh/ruff/pull/30668",
        "commit": "1b0606b218e6fbede35d22c8921c6c71f7ebfdac"
      },
      {
        "number": 30684,
        "area": "[ty] Avoid quadratic deduplication when displaying literal unions (#30684)",
        "url": "https://github.com/astral-sh/ruff/pull/30684",
        "commit": "dee3e8cd82a330678da00c023be4a6a71d125a94"
      },
      {
        "number": 30667,
        "area": "[ty] Skip tuple specialization for unrelated nominal targets (#30667)",
        "url": "https://github.com/astral-sh/ruff/pull/30667",
        "commit": "4cdf7cacc3f3dc4413579a718eef755095d801d2"
      },
      {
        "number": 30671,
        "area": "[ty] Avoid rebuilding ordinary function signatures to check for type guards (#30671)",
        "url": "https://github.com/astral-sh/ruff/pull/30671",
        "commit": "bda568d1b665fe1581b38f749debc5ecb25f9643"
      },
      {
        "number": 30674,
        "area": "[ty] Skip unnecessary member lookups for enum values (#30674)",
        "url": "https://github.com/astral-sh/ruff/pull/30674",
        "commit": "68354a7ba38109ca6648209bfcc487991b5f5f70"
      },
      {
        "number": 30645,
        "area": "[ty] Reuse materializations of shared unions (#30645)",
        "url": "https://github.com/astral-sh/ruff/pull/30645",
        "commit": "661a84100c4736f507090dd31143069215a451df"
      },
      {
        "number": 30714,
        "area": "[ty] Filter member completions before looking up documentation (#30714)",
        "url": "https://github.com/astral-sh/ruff/pull/30714",
        "commit": "b2287d635d9be03e9f57452c15cb0a16b4fe3e50"
      },
      {
        "number": 30680,
        "area": "[ty] Defer constructing instance types during generated member lookup (#30680)",
        "url": "https://github.com/astral-sh/ruff/pull/30680",
        "commit": "b7014a05ff6db310ca2b3b24f6d82263067d17a6"
      },
      {
        "number": 30665,
        "area": "[ty] Skip unrelated definitions and imports in semantic token range requests (#30665)",
        "url": "https://github.com/astral-sh/ruff/pull/30665",
        "commit": "dd5afa8e5338a2fb81fa1ce26cde97dc0d03d0e3"
      },
      {
        "number": 30702,
        "area": "[ty] Skip inclusion checks when selecting a program under a source root (#30702)",
        "url": "https://github.com/astral-sh/ruff/pull/30702",
        "commit": "295982d1919680d1c63af946e8f0bac8bae344a2"
      },
      {
        "number": 30698,
        "area": "[ty] Skip impossible subtype checks for strings in class object unions (#30698)",
        "url": "https://github.com/astral-sh/ruff/pull/30698",
        "commit": "75fabee2e0a069b6bf5a1af4226025afa0324fa5"
      }
    ]
  }
};
