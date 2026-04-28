const express = require('express');
const promClient = require('prom-client');

const app = express();
const port = 8000;

// Create Prometheus counters
const httpRequestCounter = new promClient.Counter({
   name: 'http_requests_total',
   help: 'Total number of HTTP requests'
});

const httpStatusCounter = new promClient.Counter({
   name: 'http_response_status_total',
   help: 'Total number of HTTP responses, categorized by status code',
   labelNames: ['status_code']
});

const pageVisitCounter = new promClient.Counter({
   name: 'page_visits_total',
   help: 'Total number of visits to different pages',
   labelNames: ['page']
});

const errorCounter = new promClient.Counter({
   name: 'application_errors_total',
   help: 'Total number of errors in the application'
});

// Middleware to count all HTTP requests
app.use((req, res, next) => {
   httpRequestCounter.inc(); // Increment the total HTTP request counter
   next();
});

// Route for the home page
app.get('/', (req, res) => {
   pageVisitCounter.inc({ page: 'home' }); // Increment the counter for home page visits
   httpStatusCounter.inc({ status_code: '2xx' });
   res.send('Welcome to the Home Page');
});

// Route for the about page
app.get('/about', (req, res) => {
   pageVisitCounter.inc({ page: 'about' }); // Increment the counter for about page visits
   httpStatusCounter.inc({ status_code: '2xx' });
   res.send('Welcome to the About Page');
});

// Route for the contact page
app.get('/contact', (req, res) => {
   pageVisitCounter.inc({ page: 'contact' }); // Increment the counter for contact page visits
   httpStatusCounter.inc({ status_code: '2xx' });
   res.send('Welcome to the Contact Page');
});

// Simulate an error route
app.get('/error', (req, res) => {
   const isError = Math.random() > 0.5; // Randomly simulate an error
   if (isError) {
      errorCounter.inc(); // Increment the error counter
      httpStatusCounter.inc({ status_code: '5xx' }); // Increment the counter for 5xx status code
      res.status(500).send('An error occurred');
   } else {
      httpStatusCounter.inc({ status_code: '2xx' });
      res.send('No error this time');
   }
});

// Endpoint to expose Prometheus metrics
app.get('/metrics', async (req, res) => {
   res.set('Content-Type', promClient.register.contentType);
   res.end(await promClient.register.metrics());
});

// Middleware to handle 404 Not Found
app.use((req, res) => {
   httpStatusCounter.inc({ status_code: '4xx' }); // Increment the counter for 4xx status codes
   res.status(404); // Set the status to 404
   res.send('Page Not Found'); // Send 404 response
});

app.listen(port, () => {
   console.log(`Node.js app running on http://localhost:${port}`);
});
