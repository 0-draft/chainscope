// The six points on the route, in the order a package passes them.
// Every statement about an incident comes from one of its `sources`.
export interface Point {
  id: string;
  letter: string;
  name: string;
  /** What normally happens at this point. */
  job: string;
  incident: string;
  date: string;
  /** One line for the route at the top of the page. */
  short: string;
  handler: string;
  accepted: string;
  missed: string;
  story: string[];
  exhibit: { caption: string; lines: string[]; note: string };
  helps: string[];
  doesNot: string[];
  sources: { label: string; url: string }[];
}

export const points: readonly Point[] = [
  {
    id: "source",
    letter: "A",
    name: "Source",
    job: "People with commit access write the code and cut the release.",
    incident: "xz Utils",
    date: "2024-03-29",
    short: "A trusted maintainer put a backdoor in the release",
    handler: "“Jia Tan”, a co-maintainer",
    accepted: "A release built and tagged by a real maintainer of the project",
    missed: "The release tarball held a build script that the git repository did not",
    story: [
      "Someone using the name Jia Tan sent a first small patch to the xz mailing list in October 2021. The patches were good and kept coming. Other accounts, seen nowhere else, complained that the only maintainer was too slow. By the end of 2022 Jia Tan was committing directly to the repository.",
      "In February 2024 they added binary test files with a backdoor hidden inside, then released version 5.6.0. Building a Debian or RPM package from that tarball put the backdoor into liblzma, which sshd loads on distributions that patch it to work with systemd.",
      "Andres Freund noticed that SSH logins on Debian unstable used too much CPU, and traced it back. The bad versions had reached Debian testing and unstable, Fedora Rawhide and the Fedora 40 beta. They had not reached most stable releases.",
    ],
    exhibit: {
      caption: "The command the build ended up running, from Freund's report",
      lines: [
        "sed rpath",
        "    ../../../tests/files/bad-3-corrupt_lzma2.xz",
        '  | tr " \\-_" " _\\-"',
        "  | xz -d",
        "  | /bin/bash >/dev/null 2>&1",
      ],
      note: "A “corrupt” test file is repaired by swapping a few characters, unpacked, and run as a shell script.",
    },
    helps: [
      "Building from the git tag instead of the uploaded tarball. The script that set it off was only in the tarball. Arch Linux switched to this the day before the public report.",
      "Comparing the tarball with the repository, file by file, before packaging it.",
    ],
    doesNot: [
      "Signed commits. The attacker was a real maintainer and would have had a valid key.",
      "Reading the diff. The payload was in binary test files, which this project had always had.",
    ],
    sources: [
      {
        label: "Andres Freund, oss-security",
        url: "https://www.openwall.com/lists/oss-security/2024/03/29/4",
      },
      { label: "Russ Cox, timeline", url: "https://research.swtch.com/xz-timeline" },
    ],
  },
  {
    id: "dependencies",
    letter: "B",
    name: "Dependencies",
    job: "Your project pulls in other people's packages, and theirs pull in more.",
    incident: "Shai-Hulud",
    date: "2025-09-15",
    short: "An npm worm republished its victims' packages",
    handler: "Hundreds of npm maintainers, without knowing",
    accepted: "New versions, published with the maintainers' own tokens",
    missed: "Nobody had asked for those versions",
    story: [
      "A worm spread through npm. When an infected package was installed, its script searched the machine for npm, GitHub and cloud credentials and copied them to a public GitHub repository named Shai-Hulud, created in the victim's own account.",
      "With the npm token it logged in as that developer, added itself to their other packages, and published new versions. Each developer it caught became a way to reach the next. CISA counted more than 500 packages.",
      "A second wave in November ran before installation instead of after it. Unit 42 counted over 25,000 malicious repositories across about 350 users. If that version found nothing to steal, it tried to delete the user's home directory.",
    ],
    exhibit: {
      caption: "What one install set off, step by step",
      lines: [
        "1  read .npmrc and environment variables",
        "2  put them in a public repository",
        "3  log in to npm as the developer",
        "4  add the worm to their other packages",
        "5  publish",
      ],
      note: "Summarized from Unit 42's analysis of the September wave.",
    },
    helps: [
      "A lockfile, installed with npm ci. You get the versions you recorded, and a surprise release waits until you ask for it.",
      "Phishing-resistant MFA on publishing accounts, which CISA asked every npm developer to turn on.",
    ],
    doesNot: [
      "A lockfile on the day you update it. If the bad version is the newest one, you lock the bad version.",
      "An SBOM on its own. It tells you afterwards that you had the package.",
    ],
    sources: [
      {
        label: "CISA alert",
        url: "https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem",
      },
      {
        label: "Unit 42 analysis",
        url: "https://unit42.paloaltonetworks.com/npm-supply-chain-attack/",
      },
    ],
  },
  {
    id: "build",
    letter: "C",
    name: "Build",
    job: "A server turns the source into the file people will run, and signs it.",
    incident: "SolarWinds Orion",
    date: "2020-12-13",
    short: "Malware on the build server swapped one source file",
    handler: "SolarWinds' own build server",
    accepted: "An update signed by SolarWinds",
    missed: "The compiler had been given a different file from the one in the project",
    story: [
      "A program that CrowdStrike calls SUNSPOT sat on the build server and checked every second for the compiler. When it saw Orion being built, it replaced one source file, InventoryManager.cs, just before the compiler read it.",
      "The result was an ordinary Orion update with a backdoor, SUNBURST, inside. The updates were signed between March and May 2020 and posted on the SolarWinds update site. Once installed, the backdoor could stay quiet for up to two weeks.",
      "The attackers also checked that their code would compile without warnings, so nobody on the Orion team would have a failed build to look into. The US government attributed the campaign to Russia's foreign intelligence service, the SVR.",
    ],
    exhibit: {
      caption: "What the build server did while Orion was compiling",
      lines: [
        "MsBuild.exe starts, building Orion",
        "SUNSPOT replaces  InventoryManager.cs",
        "the compiler reads the replacement",
        "SolarWinds.Orion.Core.BusinessLayer.dll",
        "signed by SolarWinds, valid",
      ],
      note: "Summarized from the CrowdStrike and Mandiant reports.",
    },
    helps: [
      "Building the same source on a second, separate machine and comparing the results.",
      "Isolated builds that start clean every time. SUNSPOT needed to live on the server and wait.",
    ],
    doesNot: [
      "Checking the signature. It was valid, because the signing happened after the swap.",
      "Reviewing the source. The change was made on the build server.",
    ],
    sources: [
      {
        label: "CrowdStrike, SUNSPOT",
        url: "https://www.crowdstrike.com/blog/sunspot-malware-technical-analysis/",
      },
      {
        label: "Mandiant, SUNBURST",
        url: "https://cloud.google.com/blog/topics/threat-intelligence/evasive-attacker-leverages-solarwinds-supply-chain-compromises-with-sunburst-backdoor",
      },
      {
        label: "CISA advisory AA20-352A",
        url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a",
      },
    ],
  },
  {
    id: "publish",
    letter: "D",
    name: "Publish",
    job: "The finished file goes to a registry under the project's name.",
    incident: "LiteLLM",
    date: "2026-03-24",
    short: "A stolen token uploaded two releases to PyPI",
    handler: "Someone holding a stolen PyPI token",
    accepted: "An upload with a valid token for the project",
    missed: "The project's release workflow had never run",
    story: [
      "Trivy, a security scanner, was compromised on 19 March 2026. LiteLLM ran Trivy in its own CI, and a PyPI token leaked that way.",
      "Five days later the attacker skipped LiteLLM's release process and uploaded versions 1.82.7 and 1.82.8 straight to PyPI. Both carried a credential stealer. Version 1.82.8 also included a .pth file, which Python runs every time it starts, whether or not the program uses LiteLLM.",
      "PyPI measured 2 hours 32 minutes from upload to quarantine; LiteLLM's own notice says about 40 minutes. The bad versions were downloaded more than 119,000 times. PyPI estimates that 40 to 50 percent of LiteLLM installs were not pinned to a version.",
    ],
    exhibit: {
      caption: "Where the two versions could be found",
      lines: ["          GitHub    PyPI", "1.82.7    no        yes", "1.82.8    no        yes"],
      note: "LiteLLM says the repository was not compromised, so reading it would have shown nothing wrong.",
    },
    helps: [
      "Trusted Publishing, where each release uses a short-lived credential tied to one workflow. There is no long-lived token to steal. LiteLLM uses it now.",
      "Waiting a few days before installing new versions. PyPI recommends this, and three days would have been plenty here.",
      "Pinned versions. LiteLLM's own Docker image pinned its dependencies and was not affected.",
    ],
    doesNot: [
      "Two-factor login. An API token does not ask for a second factor.",
      "Trusted Publishing, if the attacker controls the workflow itself.",
    ],
    sources: [
      {
        label: "PyPI incident report",
        url: "https://blog.pypi.org/posts/2026-04-02-incident-report-litellm-telnyx-supply-chain-attack/",
      },
      { label: "LiteLLM notice", url: "https://docs.litellm.ai/blog/security-update-march-2026" },
      {
        label: "Datadog Security Labs",
        url: "https://securitylabs.datadoghq.com/articles/litellm-compromised-pypi-teampcp-supply-chain-campaign/",
      },
    ],
  },
  {
    id: "resolve",
    letter: "E",
    name: "Resolve",
    job: "Your tools turn a name and a version into one exact file.",
    incident: "tj-actions/changed-files",
    date: "2025-03-14",
    short: "Existing version tags were moved to a bad commit",
    handler: "GitHub, following a tag",
    accepted: "The same version number as yesterday",
    missed: "The tag now pointed to a different commit",
    story: [
      "More than 23,000 repositories used this GitHub Action to list the files changed in a pull request. Most asked for it by tag, such as v44. A git tag is a label, and whoever controls the repository can move it.",
      "On 14 March 2025 an attacker moved the old tags to a new commit. Workflows that nobody had edited began running different code. It read the runner's memory, encoded the secrets it found, and printed them in the build log. In a public repository, anyone can read that log.",
      "StepSecurity noticed an unexpected network call to gist.githubusercontent.com. CISA says that another compromised action, reviewdog/action-setup, may have opened the way in.",
    ],
    exhibit: {
      caption: "Three different versions, one commit, from the GitHub advisory",
      lines: [
        "v1.0.0       0e58ed8671d6",
        "v35.7.7-sec  0e58ed8671d6",
        "v44.5.1      0e58ed8671d6",
      ],
      note: "Hashes shortened. Years of releases should not share a commit.",
    },
    helps: [
      "Writing the full commit hash in the workflow instead of a tag. A hash cannot be moved to other code.",
      "Giving each workflow only the secrets it needs, so there is less in memory to read.",
    ],
    doesNot: [
      "Pinning to an exact version such as v44.5.1. That is still a tag, and it was moved too.",
      "A pinned hash, if you update it to the bad commit while the attack is on.",
    ],
    sources: [
      {
        label: "GitHub advisory, CVE-2025-30066",
        url: "https://github.com/advisories/GHSA-mrrh-fwg8-r2c3",
      },
      {
        label: "CISA alert",
        url: "https://www.cisa.gov/news-events/alerts/2025/03/18/supply-chain-compromise-third-party-tj-actionschanged-files-cve-2025-30066-and-reviewdogaction",
      },
      {
        label: "OX Security",
        url: "https://www.ox.security/blog/15-hours-of-open-sourced-hell-lessons-learned-from-tj-actions-changed-files/",
      },
    ],
  },
  {
    id: "install",
    letter: "F",
    name: "Install",
    job: "The file is unpacked on your machine, and its install script runs.",
    incident: "pgserve",
    date: "2026-04-21",
    short: "An install script stole credentials and spread",
    handler: "npm, on a developer's laptop or in CI",
    accepted: "The real pgserve package, one version newer",
    missed: "The new version had an install script, and no matching git tag",
    story: [
      "pgserve is a small PostgreSQL server for development. On 21 April 2026 three new versions appeared on npm that its repository knew nothing about. The last real one, 1.1.10, was tagged on GitHub; 1.1.11, 1.1.12 and 1.1.13 were not.",
      "They added one line to package.json, which npm runs as soon as the package is installed, before you have used it. The script behind it was 1,143 lines long. It collected npm, GitHub, cloud, SSH and Kubernetes credentials, and Chrome passwords.",
      "Then it looked for packages the victim could publish and infected those too. If it found PyPI credentials, it did the same with Python packages.",
    ],
    exhibit: {
      caption: "The line added to package.json, from StepSecurity",
      lines: ['"postinstall": "node scripts/check-env.cjs || true"'],
      note: "“|| true” hides any failure, so the install always looks as if it went well.",
    },
    helps: [
      "Installing with npm's --ignore-scripts option, and allowing scripts only for packages that need them.",
      "Installing inside a container that has no credentials in it.",
    ],
    doesNot: [
      "Checking the spelling of the name. This was the real package.",
      "Turning off install scripts, if the bad code is in the library itself. It runs when you import it.",
    ],
    sources: [
      {
        label: "StepSecurity",
        url: "https://www.stepsecurity.io/blog/pgserve-compromised-on-npm-malicious-versions-harvest-credentials",
      },
      {
        label: "The Register",
        url: "https://www.theregister.com/2026/04/22/another_npm_supply_chain_attack/",
      },
    ],
  },
];
