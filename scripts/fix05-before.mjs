import {chromium} from 'playwright'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{for(const width of [1440,390]){const page=await browser.newPage({viewport:{width,height:1000}});await page.addInitScript(()=>localStorage.setItem('santhosha-theme','dark'));await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(3000);await page.screenshot({path:`docs/fix05/before-${width}.png`});await page.close()}}finally{await browser.close()}
