// @vitest-environment node
// Run the exported mock nodes with synthetic items and capture their actual log arguments.
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";
import notifications from "./workflows/1-borrow-request-notifications.json";
import reminders from "./workflows/2-daily-overdue-reminders.json";

function runNode(workflow: typeof notifications | typeof reminders, name: string, input: object) {
  const parameters = workflow.nodes.find((node) => node.name === name)?.parameters;
  if (!parameters || !("jsCode" in parameters)) throw new Error(`Missing code for ${name}`);
  const log = vi.fn();
  const output = runInNewContext(
    `(function(){${parameters.jsCode}})()`,
    { ...input, console: { log } },
    { timeout: 1000 },
  );
  return { output, log };
}

it("logs only the event id, type and outcome for a loan message", () => {
  const event = {
    eventId: "loan1:approved",
    type: "loan.approved",
    loan: { toolName: "Saw", startDate: "2026-12-19", endDate: "2026-12-20" },
    recipient: { role: "borrower", firstName: "Jaan" },
    otherPerson: { firstName: "Mari" },
  };
  const message = runNode(notifications, "Write message", { $input: { first: () => ({ json: { event } }) } });

  const { log, output } = runNode(notifications, "Send notification (mock: log)", {
    $input: { all: () => message.output },
  });

  expect(log.mock.calls).toEqual([
    [JSON.stringify({ eventId: event.eventId, type: event.type, outcome: "mock_sent" })],
  ]);
  expect(output).toEqual(message.output);
});

it("logs only the reminder key, type and outcome and preserves the write-back key", () => {
  const loan = {
    loanId: "loan1",
    reminderKey: "loan1:2026-12-19",
    borrowerFirstName: "Jaan",
    toolName: "Saw",
    dueDate: "2026-12-18",
    daysOverdue: 1,
  };

  const { log, output } = runNode(reminders, "Send reminder (mock: log)", { $json: loan });

  expect(log.mock.calls).toEqual([
    [JSON.stringify({ eventId: loan.reminderKey, type: "loan.overdue", outcome: "mock_sent" })],
  ]);
  expect(output).toMatchObject({ json: { loanId: loan.loanId, reminderKey: loan.reminderKey } });
});
