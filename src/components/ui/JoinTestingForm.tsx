import type { FormEvent } from "react";
import { site } from "../../data";

// Closed-testing sign-up: opens the visitor's mail app with their Google Play
// email filled in, so they send the request themselves. No backend to run.
export default function JoinTestingForm({ projectName }: { projectName: string }) {
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email") as string;
    const subject = `Add me to the ${projectName} closed test`;
    const body = `Hi Athul,\n\nPlease add me as a tester for ${projectName} on Google Play.\n\nMy Google Play email: ${email}\n`;
    // Navigation, not a form submission, so the CSP's form-action 'self' still holds.
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="join-test" id="join-testing">
      <p className="label label--flame">
        <i className="pulse" aria-hidden="true" /> Closed testing on Google Play
      </p>
      <h2 className="join-test-title">Want to try it early?</h2>
      <p>
        {projectName} is in closed testing. Send me the email you use on Google Play and I will
        add you as a tester, so you can install it from the Play Store and get every update
        automatically.
      </p>
      <form className="join-test-form" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="join-email">
          Your Google Play email
        </label>
        <input
          id="join-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@gmail.com"
        />
        <button className="btn btn--flame" type="submit">
          Request access
        </button>
      </form>
      <p className="join-test-note">
        This opens your mail app with a ready-to-send message to {site.contact.email}.
      </p>
    </div>
  );
}
