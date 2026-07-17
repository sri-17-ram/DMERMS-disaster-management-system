const fs = require('fs');
const path = require('path');
const dir = 'backend/src/main/java/com/dmerms/controller/';
const files = fs.readdirSync(dir);
for (const file of files) {
  if (file.endsWith('.java')) {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    content = content.replace(/'SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM'/g, "'SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR'");
    content = content.replace(/'SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER'/g, "'SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR'");
    fs.writeFileSync(path.join(dir, file), content);
  }
}
console.log('Done replacing java annotations.');
