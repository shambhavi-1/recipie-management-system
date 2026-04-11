const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 430, height: 932 });
  
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle', timeout: 60000 }).catch(e => console.log('goto timeout', e));
  await page.screenshot({ path: 'screenshot_home.png', fullPage: true });
  console.log('Home done');
  
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle', timeout: 60000 }).catch(e => console.log('goto timeout', e));
  await page.screenshot({ path: 'screenshot_login.png', fullPage: true });
  console.log('Login done');
  
  await page.goto('http://localhost:5173/register', { waitUntil: 'networkidle', timeout: 60000 }).catch(e => console.log('goto timeout', e));
  await page.screenshot({ path: 'screenshot_register.png', fullPage: true });
  console.log('Register done');
  
  await page.goto('http://localhost:5173/explore', { waitUntil: 'networkidle', timeout: 60000 }).catch(e => console.log('goto timeout', e));
  await page.screenshot({ path: 'screenshot_explore.png', fullPage: true });
  console.log('Explore done');
  
  await browser.close();
  console.log('All screenshots saved');
})().catch(e => console.error(e));
