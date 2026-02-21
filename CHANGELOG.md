# Changelog

All notable changes to Markdown Editor will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-02-21

### Added
- Live split view editor (editor + preview side by side)
- CodeMirror 6 editor with Markdown syntax highlighting
- Wikilink support: `[[Page Name]]` and `[[Page Name|Alias]]`
- Obsidian-style callouts: `> [!NOTE]`, `> [!WARNING]`, etc.
- YAML frontmatter/properties panel
- Auto-save with 2-second debounce
- Ctrl+S / Cmd+S manual save shortcut
- Etag-based conflict detection (prevents data loss with multiple open tabs)
- View mode toggle: Editor only / Split / Preview only
- View mode persisted in localStorage
- File handler registration — double-click .md files to open this editor
- GitHub Actions release workflow
