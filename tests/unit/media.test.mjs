import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { milestones, notes } from "../../app/data/journal.ts";
import { links } from "../../app/data/profile.ts";
import { trips } from "../../app/data/trips.ts";
import { websites } from "../../app/data/websites.ts";

const publicDir = new URL("../../public/", import.meta.url);

test("every website has all three screenshot sizes", () => {
  const files = new Set(readdirSync(new URL("websites/", publicDir)));

  for (const { slug } of websites) {
    for (const suffix of ["-small", "-medium", ""]) {
      const filename = `${slug}${suffix}.webp`;
      assert.ok(files.has(filename), `Missing screenshot: ${filename}`);
    }
  }
});

test("the journal, profile and passport have their photos", () => {
  const photos = new Set(readdirSync(new URL("photos/", publicDir)));
  const ids = ["jacob", ...notes.map((note) => note.img), ...trips.map((trip) => trip.id)];

  for (const id of ids) {
    assert.ok(photos.has(`${id}.webp`), `Missing photo for ${id}`);
  }
});

test("each Field Notes milestone points to a unique photo ID in the album", () => {
  const ids = new Set(notes.map((note) => note.img));
  assert.equal(ids.size, notes.length, "Duplicate photo IDs would merge Shutterbug progress");

  for (const { name, photo } of milestones) {
    assert.ok(ids.has(photo), `Missing photo for ${name}`);
  }
});

test("the résumé and all Synchrony clips are available", () => {
  const tracks = JSON.parse(readFileSync(new URL("../../app/data/datasets/music.json", import.meta.url), "utf8"));

  for (const path of [links.resume, ...tracks.map((track) => `/music/${track.id}.mp3`)]) {
    const file = statSync(new URL(`.${path}`, publicDir));
    assert.ok(file.isFile() && file.size > 0, `Missing or empty file at ${path}`);
  }
});
