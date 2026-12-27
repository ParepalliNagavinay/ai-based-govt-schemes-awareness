import test from 'node:test';
import assert from 'node:assert/strict';
import {sendEmailJsContact} from '../src/lib/contactEmailJs.js';

const config = {serviceId: 'service-test', templateId: 'template-test', publicKey: 'public-test'};
const data = {name: 'Visitor', email: 'visitor@example.org', subject: 'General enquiry', message: 'Hello there.'};

test('sends only the requested template parameters', async () => {
  const calls = [];
  await sendEmailJsContact(data, config, async (...args) => { calls.push(args); });
  assert.deepEqual(calls, [[config.serviceId, config.templateId, {
    from_name: data.name, reply_to: data.email, subject: data.subject, message: data.message
  }, {publicKey: config.publicKey}]]);
});

test('missing configuration and delivery failures produce useful generic errors', async () => {
  await assert.rejects(sendEmailJsContact(data, {}, () => assert.fail('unexpected send')), /not configured/);
  await assert.rejects(sendEmailJsContact(data, config, async () => {
    throw new Error('provider detail');
  }), error => /could not be sent/.test(error.message) && !error.message.includes('provider detail'));
});
