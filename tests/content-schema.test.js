import test from 'node:test';
import assert from 'node:assert/strict';
import content from '../src/content/content.json' with { type: 'json' };
import schema from '../src/content/content.schema.json' with { type: 'json' };

test('experience and project entries satisfy their machine-readable contracts', () => {
  for (const language of ['en', 'zh']) {
    for (const [collection, definition] of [['experience', 'experienceItem'], ['projects', 'projectItem']]) {
      const required = schema.definitions[definition].required;
      for (const item of content[language][collection].items) {
        for (const field of required) assert.ok(Object.hasOwn(item, field), `${language}.${collection} is missing ${field}`);
        assert.equal(Array.isArray(item.metrics), collection === 'projects');
      }
    }
  }
});

test('content schema documents stable bilingual collection interfaces', () => {
  assert.deepEqual(schema.required, ['en', 'zh']);
  assert.deepEqual(schema.definitions.projectItem.properties.metrics.items, { "$ref": "#/definitions/metric" });
  assert.deepEqual(schema.definitions.metric.required, ['label', 'value']);
  assert.ok(schema.definitions.experienceItem.properties.bullets.minItems >= 1);
});
