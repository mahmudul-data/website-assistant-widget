# Website assistant widget

**Sample project - fictional data**

**[Open the live demo](https://chand-01.github.io/website-assistant-widget/)**

![Cover](images/cover.png)

A question box for a website. It answers from a small FAQ file, in the browser, without a server. The lamp shop around it is fictional.

## How it works
- `widget/faq.json` holds the questions, answers and other words for the same thing
- `widget/matcher.js` finds the best entry and accepts small typing mistakes
- If no entry is a safe match, it offers similar questions or the contact form. It does not make up answers

## Add it to a page
```html
<faq-assistant faq="widget/faq.json"></faq-assistant>
<script type="module" src="widget/assistant.js"></script>
```

## Optional: AI for the other questions
`server/` is a small Node.js example that passes unanswered questions, together with the FAQ, to the Claude API. The API key stays on the server and is read from an environment variable.

```
npm install
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
npm run server
```
Then add `endpoint="http://localhost:8787/api/ask"` to the tag. On a real server, set `ALLOWED_ORIGIN` to your website. The model needs 30-day data retention at the provider, so mention the service in your privacy notice.

The live demo does not use the server. The server code was tested with a stand-in for the API, not with live AI answers.

## Tests
`npm test` checks 13 real-life questions, typing mistakes, questions the FAQ cannot answer, and the server's limits.

## Screenshots
<img src="images/1_answers.png" alt="Answers">

<img src="images/2_shop.png" alt="Shop">

<img src="images/3_phone.png" alt="Phone" width=300>

---
Made by Mahmudul Alam, Data, Excel & Automation Specialist | Web Developer. More samples: [portfolio](https://github.com/Chand-01/portfolio)
