// Runs ChatGPT's two V3 specs (as written) against a local copy of the site. Start the server first: node tests/serve.js . (prints TEST_BASE_URL)
export default {testDir:'.',timeout:60000,reporter:[['list'],['json',{outputFile:'../../results/chatgpt-specs.json'}]],use:{browserName:'chromium'}};
