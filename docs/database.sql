-- SQLite/CAPACITOR-Community SQLite schema
CREATE TABLE IF NOT EXISTS repos (
  id TEXT PRIMARY KEY, url TEXT NOT NULL UNIQUE, added_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS plugins (
  id TEXT PRIMARY KEY, name TEXT, site TEXT, lang TEXT, version TEXT, url TEXT,
  icon_url TEXT, custom_css TEXT, code TEXT, installed INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS novels (
  id TEXT PRIMARY KEY, source_plugin_id TEXT, source_path TEXT, name TEXT,
  cover TEXT, author TEXT, status TEXT, summary TEXT, updated_at INTEGER
);
CREATE TABLE IF NOT EXISTS chapters (
  plugin_id TEXT, novel_id TEXT, path TEXT, name TEXT, release_time TEXT,
  chapter_number REAL, PRIMARY KEY (plugin_id, novel_id, path)
);
CREATE TABLE IF NOT EXISTS bookmarks (
  novel_id TEXT PRIMARY KEY, added_at INTEGER
);
CREATE TABLE IF NOT EXISTS reading (
  novel_id TEXT, chapter_path TEXT, position REAL, updated_at INTEGER,
  PRIMARY KEY (novel_id, chapter_path)
);
CREATE TABLE IF NOT EXISTS downloads (
  novel_id TEXT, chapter_path TEXT, content TEXT, progress REAL,
  PRIMARY KEY (novel_id, chapter_path)
);
CREATE TABLE IF NOT EXISTS translations (
  key TEXT PRIMARY KEY, text TEXT, provider TEXT, language TEXT, updated_at INTEGER
);
CREATE TABLE IF NOT EXISTS glossaries (
  novel_id TEXT, source TEXT, target TEXT, PRIMARY KEY(novel_id, source)
);
CREATE TABLE IF NOT EXISTS reading_stats (
  day TEXT PRIMARY KEY, minutes INTEGER, chapters INTEGER
);
