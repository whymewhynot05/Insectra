# Insectra

**和一支数字昆虫乐队即兴演奏，捕捉值得继续发展的音乐灵感。**

Insectra 是一个开源音乐灵感工具：一支虚拟乐队会与你共同生成、交换和发展音乐想法。选择方向、启动乐队、留下有效片段，再到 DAW 中继续制作。

[English README](README.md) ·
[在线体验](https://insectra-pixel-jam.sharp-badge-4827.chatgpt.site) ·
[参与贡献](CONTRIBUTING.md) ·
[SoundFont 安装](docs/SOUNDFONTS.md)

> 当前状态：**0.1.0 alpha**。核心 Jam、捕获、确定性 Seed、MIDI/WAV 导出和浏览器音频路径已经可用，但 API 与存档结构仍可能调整。

## Generate · Capture · Develop

### Generate：生成

组建乐队，让不同角色在同一 Groove、和声、编排和互动语境中生成素材：

- 鼓 Groove 与 Fill；
- Bassline 与节奏 Hook；
- 和弦 Vamp、Voicing 与 Comping；
- Riff、Lead Motif 与 Countermelody；
- Call-and-response 与段落变化。

Insectra 不是把随机音符拼在一起。每个声部都有角色、乐句方言、记忆和互动关系，因此生成结果更连续、更容易理解。

### Capture：捕捉

- 把最近 8 小节按虫子或按角色导出为 MIDI；
- 把当前混音导出为立体声 WAV；
- 复制并恢复可复现的 Jam Seed；
- 锁定当前段落或和声，让乐队其他部分继续发展。

### Develop：继续发展

MIDI 是 Insectra 与 DAW 之间的桥梁。它不是“一键生成整首歌”的替代品，而是一位灵感伙伴：你可以继续编辑乐句、更换乐器、重新编排，或者交给真实乐队演奏。

## 从 Jam 到歌曲

```text
选择情绪
  ↓
启动乐队
  ↓
发现一个片段
  ↓
锁定段落或和声
  ↓
导出 MIDI / WAV
  ↓
在 DAW 中继续创作
```

## 快速开始

需要 Node.js 20 或更高版本。

```bash
git clone https://github.com/whymewhynot05/Insectra.git
cd Insectra
npm ci
npm run dev
```

浏览器需要用户手势才能启动音频，请先进入 Jam。源码仓库不包含大型 SoundFont；未安装时应用会使用内置合成回退。完整真实乐器音色的安装方式见 [SoundFont 指南](docs/SOUNDFONTS.md)。

## 验证

```bash
npm run lint
npm run build
npm run verify:v5
```

## 路线图

以下能力是明确方向，但尚未作为已完成功能宣传：

- 锁定单条乐句或动机；
- 生成“更简单、更繁密、重配和声”等受控变体；
- 把一个动机传递给另一位虚拟乐手；
- 回看与比较最近捕获的灵感片段；
- 保存包含引擎版本、乐队状态与锁定动机的完整 Jam 文档。

## 参与开源

- 音乐人：Style Preset、Groove Template、Chord Vocabulary、Example Seed；
- 音色设计者：可再分发的 Voice Pack 与 Articulation Profile；
- 开发者：Generator、Operator、Verifier、Audio Backend 与 UI 工具。

请先阅读 [贡献指南](CONTRIBUTING.md) 和 [行为准则](CODE_OF_CONDUCT.md)。

## 许可证

源码使用 [Apache License 2.0](LICENSE)。SoundFont 作为独立 Release 资产分发并保留各自许可证，详情见 [THIRD_PARTY_SOUNDS.md](THIRD_PARTY_SOUNDS.md)。项目不会复制或分发 Windows `gm.dls`。
