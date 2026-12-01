/* Compact builders for original practice items. Content files only add data. */
(function (root) {
  const TOEFL = { itp: [], ibt: [], bank: {} };
  root.TOEFL = TOEFL;

  function partA(rows) {
    return rows.map(function (r) {
      return {
        id: r[0], part: "A", skill: r[1],
        clips: r[2].map(function (line) { return { who: line[0], text: line[1] }; })
          .concat([{ who: "N", text: r[3] }]),
        stem: r[3], choices: r[4], answer: r[5], explanation: r[6]
      };
    });
  }

  function group(id, part, lines, questions) {
    return {
      id: id, part: part,
      clips: lines.map(function (line) { return { who: line[0], text: line[1] }; }),
      questions: questions.map(function (q) {
        return { id: q[0], skill: q[1], stem: q[2], choices: q[3], answer: q[4], explanation: q[5] };
      })
    };
  }

  function completion(rows) {
    return rows.map(function (r) {
      return { id: r[0], kind: "completion", skill: r[1], sentence: r[2], choices: r[3], answer: r[4], explanation: r[5] };
    });
  }

  function errorItems(rows) {
    return rows.map(function (r) {
      return {
        id: r[0], kind: "error", skill: r[1],
        segments: r[2].map(function (seg) { return { text: seg[0], mark: seg[1] || null }; }),
        answer: r[3], explanation: r[4]
      };
    });
  }

  function passages(list) {
    const passages = [];
    const questions = [];
    list.forEach(function (p) {
      passages.push({ id: p.id, title: p.title, paragraphs: p.paragraphs });
      p.questions.forEach(function (q) {
        questions.push({ id: q[0], passageId: p.id, skill: q[1], stem: q[2], choices: q[3], answer: q[4], explanation: q[5] });
      });
    });
    return { passages: passages, questions: questions };
  }

  function gapCore(word) {
    const m = /^([^A-Za-z]*)([A-Za-z]+(?:['-][A-Za-z]+)?)([^A-Za-z]*)$/.exec(word);
    if (!m) return null;
    const core = m[2];
    if (core.length < 4) return null;
    const n = Math.floor(core.length / 2);
    return { pre: m[1], post: m[3], show: core.slice(0, n), answer: core.slice(n), full: core };
  }

  function ctw(id, lead, rest) {
    const words = rest.trim().split(/\s+/);
    const pieces = [];
    let gaps = 0;
    let i = 0;
    for (; i < words.length && gaps < 10; i++) {
      const oneBased = i + 1;
      if (oneBased % 2 === 0) {
        const g = gapCore(words[i]);
        if (!g) {
          pieces.push({ type: "text", value: words[i] + " " });
          continue;
        }
        gaps += 1;
        pieces.push({
          type: "gap", id: id + "-g" + gaps, skill: "vocabulary",
          pre: g.pre, post: g.post, show: g.show, answer: g.answer, full: g.full,
          explanation: "The completed word is \"" + g.full + "\"."
        });
        continue;
      }
      pieces.push({ type: "text", value: words[i] + " " });
    }
    for (; i < words.length; i++) pieces.push({ type: "text", value: words[i] + " " });
    return { type: "ctw", id: id, lead: lead, pieces: pieces, gapCount: gaps };
  }

  function daily(id, genre, title, blocks, questions) {
    return {
      type: "daily", id: id, genre: genre, title: title, blocks: blocks,
      questions: questions.map(function (q) {
        return { id: q[0], skill: q[1], stem: q[2], choices: q[3], answer: q[4], explanation: q[5] };
      })
    };
  }

  function academic(id, title, paragraphs, questions) {
    return {
      type: "academic", id: id, title: title, paragraphs: paragraphs,
      questions: questions.map(function (q) {
        return { id: q[0], skill: q[1], stem: q[2], choices: q[3], answer: q[4], explanation: q[5] };
      })
    };
  }

  function choose(rows) {
    return rows.map(function (r) {
      return { type: "choose", id: r[0], skill: r[1], who: r[2], text: r[3], choices: r[4], answer: r[5], explanation: r[6] };
    });
  }

  function dialog(id, kind, lines, questions) {
    return {
      type: "dialog", id: id, kind: kind,
      clips: lines.map(function (line) { return { who: line[0], text: line[1] }; }),
      questions: questions.map(function (q) {
        return { id: q[0], skill: q[1], stem: q[2], choices: q[3], answer: q[4], explanation: q[5] };
      })
    };
  }

  function buildSentence(id, skill, lead, before, after, chunks, answer, explanation) {
    return { type: "build", id: id, skill: skill, lead: lead, before: before, after: after, chunks: chunks, answer: answer, explanation: explanation };
  }

  function bankPush(skill, items) {
    if (!TOEFL.bank[skill]) TOEFL.bank[skill] = [];
    items.forEach(function (item) {
      item.skill = skill;
      TOEFL.bank[skill].push(item);
    });
  }

  root.TOEFL_BUILD = {
    partA: partA, group: group, completion: completion, errorItems: errorItems, passages: passages,
    ctw: ctw, daily: daily, academic: academic, choose: choose, dialog: dialog, buildSentence: buildSentence,
    bankPush: bankPush, gapCore: gapCore
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
