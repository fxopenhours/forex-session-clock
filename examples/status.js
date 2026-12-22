import { getMarketStatus } from "../src/index.js";

const status = getMarketStatus();
console.log("Forex week open:", status.weekOpen);
for (const session of status.sessions) {
  console.log(`${session.name}: ${session.openNow ? "OPEN" : "closed"}`);
}
console.log("London-NY overlap:", status.londonNyOverlap);
console.log("Live clock: https://fxopenhours.com/");
