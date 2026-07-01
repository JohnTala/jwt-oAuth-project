const fs = require('fs').promises;
const path = require('path');
const { format } = require('date-fns');
const { v4: uuid } = require('uuid');

const logEventsFunct = async (msg) => {
    const dateTime = format(new Date(), 'yyyy/MM/dd\tHH:mm:ss');
    const logItem = `${dateTime}\t${uuid()}\t${msg}\n`;

    console.log(logItem);

    // Create logs folder in the project root
    const logsDir = path.join(process.cwd(), 'logs');
    const logFile = path.join(logsDir, 'logEvents.txt');

    try {
        // Create the logs directory if it doesn't exist
        await fs.mkdir(logsDir, { recursive: true });

        // Append the log entry
        await fs.appendFile(logFile, logItem, 'utf8');

        console.log('Log written successfully.');
        console.log('File:', logFile);

    } catch (err) {
        console.error('Error writing log file:', err);
    }
};

module.exports = logEventsFunct;