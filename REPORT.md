# Report

Student ID: 202410655

I tested two levels, unit and API, as agreed with the instructor (UI tests were not required for this project).

## 1. Which defect did you find first, and which test exposed it? What was the fix?

The first defect was in the discount rule of `OrderService.applyDiscount`. The README says the 10% discount applies only when the subtotal is greater than 100, but the original code also discounted a subtotal of exactly 100. The unit test `subtotalOfExactly100GetsNoDiscount` (4 x 25) failed because it expected a total of 100.0 and got 90.0. The fix was to use `subtotal > 100` instead of `subtotal >= 100`.

The second defect was in the quantity check: a quantity of 0 was accepted and returned 201 instead of 400. The tests `zeroQuantityIsRejected` (unit) and `quantity of zero returns 400` (API) exposed it. The fix was to reject `quantity <= 0`.

## 2. Which level gave feedback fastest? Which was slowest? Give the times you saw.

Unit tests were the fastest: about 27 seconds for the `unit-tests` job, because they only run Java with a mocked gateway. API tests were slower: about <<Y>> seconds for the `api-tests` job, because the job has to start Spring Boot, wait for port 8080, install the Playwright dependencies and then send real HTTP requests.

## 3. Why do the later tests run last, and what would happen to the pipeline time if the order were reversed?

The slower and more expensive tests run last. Unit tests are cheap and point at the exact method that is broken, so if they fail there is no reason to pay for starting the backend. With `needs: unit-tests`, a unit failure stops the API job immediately. If the order were reversed, every small logic mistake would still cost the full backend startup and HTTP run before we learn about it, so a failing pipeline would take much longer to report and would use more runner minutes.

## 4. What did you have to change in the tests so they could run on the pipeline?

The tests use `baseURL: 'http://localhost:8080'` from `playwright.config.ts`, so no hard-coded machine addresses are inside the tests. On the pipeline I had to add steps that do not exist on my machine: set up Java 25 and Node, start the backend in the background with `nohup`, and a wait loop that calls `curl` on `http://localhost:8080/` until the app answers, because the tests would otherwise run before Spring Boot is ready. I also upload the Playwright report as an artifact when the API tests fail.

## 5. One test that was flaky or failed for an unexpected reason. What caused it?

The first run of the pipeline failed in `api-tests` at the step "Wait for backend" after about 2 minutes, even though the API tests never ran. The job log only showed Maven downloading metadata and plugins; there was no application error. The cause was that on a clean runner Maven had to download the Spring Boot plugin dependencies before the app could start, and my wait loop only waited 60 x 2 seconds = 120 seconds, so the step gave up before the backend was ready. On my machine everything was already cached, so I never saw this. I fixed it by adding a separate "Build backend" step (`mvn -B -DskipTests package`) that downloads the dependencies first, by increasing the wait to 120 x 2 seconds, and by printing the last 40 lines of the backend log instead of the first 20.
