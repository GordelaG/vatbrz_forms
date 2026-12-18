"use client";

import {
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from "react";
import Icon from "@/components/Icon";
import { DatePicker, TimePicker } from "@/components/ui/date-time";
import { searchAtcPositions } from "@/lib/atc-positions";
import {
  ATC_RATINGS,
  emptyReport,
  validateAtcReport,
  type AtcReport,
  type ReportErrors,
} from "@/lib/atc-report";
import { PORTAL_LINKS, submitAtcReport } from "@/lib/atc-report-delivery";
import { zonedNow } from "@/lib/date-time";
import type { Dictionary } from "@/lib/i18n";
import {
  clearSavedIdentity,
  getSavedIdentityServerSnapshot,
  getSavedIdentitySnapshot,
  hasIdentityData,
  saveIdentity,
  subscribeSavedIdentity,
  type SavedIdentity,
} from "@/lib/saved-identity";
import styles from "./AtcReportForm.module.css";

const RATING_EMOJIS = ["🤩", "😊", "😐", "😞"] as const;

const REQUIRED_FIELDS: (keyof AtcReport)[] = [
  "cid",
  "name",
  "email",
  "position",
  "date",
  "time",
  "rating",
  "comments",
];

type IdentityKey = keyof SavedIdentity;

export default function AtcReportForm({
  lang,
  dict,
  pickers,
}: {
  lang: string;
  dict: Dictionary["atcReport"];
  pickers: Dictionary["pickers"];
}) {
  const [rawData, setRawData] = useState<AtcReport>({ ...emptyReport });
  const [identityTouched, setIdentityTouched] = useState<
    Partial<Record<IdentityKey, boolean>>
  >({});
  const [errors, setErrors] = useState<ReportErrors>({});
  const [review, setReview] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [receivedAt, setReceivedAt] = useState<string | null>(null);
  const [positionOpen, setPositionOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const sendingRef = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const savedIdentity = useSyncExternalStore(
    subscribeSavedIdentity,
    getSavedIdentitySnapshot,
    getSavedIdentityServerSnapshot,
  );

  const data: AtcReport = useMemo(
    () => ({
      ...rawData,
      cid: identityTouched.cid ? rawData.cid : (savedIdentity?.cid ?? rawData.cid),
      name: identityTouched.name
        ? rawData.name
        : (savedIdentity?.name ?? rawData.name),
      email: identityTouched.email
        ? rawData.email
        : (savedIdentity?.email ?? rawData.email),
    }),
    [rawData, identityTouched, savedIdentity],
  );

  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(lang === "en" ? "en-US" : "pt-BR"),
    [lang],
  );

  const positionSuggestions = useMemo(
    () => searchAtcPositions(data.position, 8),
    [data.position],
  );

  const showSuggestions =
    positionOpen &&
    positionSuggestions.length > 0 &&
    !(
      positionSuggestions.length === 1 &&
      positionSuggestions[0].callsign === data.position.trim().toUpperCase()
    );

  const update = (key: keyof AtcReport, value: string) => {
    if (key === "cid" || key === "name" || key === "email") {
      setIdentityTouched((current) => ({ ...current, [key]: true }));
    }
    setRawData((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const selectPosition = (callsign: string) => {
    update("position", callsign);
    setPositionOpen(false);
    setActiveSuggestion(-1);
  };

  const handlePositionKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestion((prev) =>
        prev < positionSuggestions.length - 1 ? prev + 1 : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestion((prev) =>
        prev > 0 ? prev - 1 : positionSuggestions.length - 1,
      );
    } else if (event.key === "Enter" && activeSuggestion >= 0) {
      event.preventDefault();
      const chosen = positionSuggestions[activeSuggestion];
      if (chosen) selectPosition(chosen.callsign);
    } else if (event.key === "Escape") {
      setPositionOpen(false);
      setActiveSuggestion(-1);
    }
  };

  const currentIdentity: SavedIdentity = {
    cid: data.cid.trim(),
    name: data.name.trim(),
    email: data.email.trim(),
  };

  const identityMatchesSaved =
    savedIdentity !== null &&
    savedIdentity.cid === currentIdentity.cid &&
    savedIdentity.name === currentIdentity.name &&
    savedIdentity.email === currentIdentity.email;

  const handleSaveIdentity = () => {
    if (saveIdentity(currentIdentity)) {
      setRawData((current) => ({
        ...current,
        cid: currentIdentity.cid,
        name: currentIdentity.name,
        email: currentIdentity.email,
      }));
      setIdentityTouched({});
    }
  };

  const handleClearIdentity = () => {
    setRawData((current) => ({
      ...current,
      cid: data.cid,
      name: data.name,
      email: data.email,
    }));
    setIdentityTouched({ cid: true, name: true, email: true });
    clearSavedIdentity();
  };

  const focusPanel = () =>
    requestAnimationFrame(() => panelRef.current?.focus());

  const fillNow = () => {
    const now = zonedNow("UTC");
    setRawData((current) => ({
      ...current,
      date: now.date,
      time: now.time,
    }));
    setErrors((current) => ({ ...current, date: undefined, time: undefined }));
  };

  const reviewReport = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateAtcReport(data, lang);
    setErrors(result.errors);
    if (!result.valid) {
      const first = Object.keys(result.errors)[0];
      requestAnimationFrame(() =>
        document.getElementById("report-" + first)?.focus(),
      );
      return;
    }
    setRawData(result.data);
    setIdentityTouched({ cid: true, name: true, email: true });
    setReview(true);
    focusPanel();
  };

  const sendReport = async () => {
    if (sendingRef.current || receivedAt) return;
    const validated = validateAtcReport(data, lang);
    if (!validated.valid) {
      setErrors(validated.errors);
      setReview(false);
      return;
    }
    sendingRef.current = true;
    setSending(true);
    setSendError(false);
    try {
      const result = await submitAtcReport(validated.data);
      setReceivedAt(result.sentAt);
      focusPanel();
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
      sendingRef.current = false;
    }
  };

  const field = (
    key: keyof AtcReport,
    label: string,
    options: InputHTMLAttributes<HTMLInputElement> = {},
    optional = false,
  ) => (
    <div className={styles.field}>
      <label htmlFor={"report-" + key}>
        {label}{" "}
        {optional ? (
          <span>{dict.optional}</span>
        ) : (
          <span aria-hidden="true">*</span>
        )}
      </label>
      <input
        {...options}
        id={"report-" + key}
        name={key}
        required={!optional}
        value={data[key]}
        onChange={(event) => update(key, event.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? "error-" + key : undefined}
      />
      {errors[key] && (
        <p id={"error-" + key} className={styles.error}>
          {errors[key]}
        </p>
      )}
    </div>
  );

  const completed = REQUIRED_FIELDS.filter((key) => data[key].trim()).length;
  const ratingIndex = ATC_RATINGS.findIndex((value) => value === data.rating);
  const observed =
    data.date && data.time
      ? `${data.date.split("-").reverse().join("/")} · ${data.time}Z`
      : "—";
  const contactIsMailto = PORTAL_LINKS.contact.startsWith("mailto:");

  return (
    <div className={styles.layout}>
      <div className={styles.panel} ref={panelRef} tabIndex={-1}>
        <div className={styles.panelHeader}>
          <div>
            <span className="eyebrow">{dict.eyebrow}</span>
            <h2>
              {receivedAt
                ? dict.titles.sent
                : review
                  ? dict.titles.review
                  : dict.titles.details}
            </h2>
          </div>
          <span className={styles.step}>
            {receivedAt ? (
              <Icon name="check" size={24} />
            ) : review ? (
              "02 / 02"
            ) : (
              "01 / 02"
            )}
            <small>
              {receivedAt
                ? dict.steps.sent
                : review
                  ? dict.steps.review
                  : dict.steps.details}
            </small>
          </span>
        </div>

        {receivedAt ? (
          <section className={styles.review} aria-label={dict.summary.aria}>
            <div className={styles.notice} role="status">
              <Icon name="check" size={24} />
              <p>{dict.summary.notice}</p>
            </div>
            <dl className={styles.reviewGrid}>
              <div>
                <dt>{dict.summary.ratedPosition}</dt>
                <dd>{data.position}</dd>
              </div>
              <div>
                <dt>{dict.summary.rating}</dt>
                <dd>
                  {dict.ratings[ratingIndex]} {RATING_EMOJIS[ratingIndex]}
                </dd>
              </div>
              <div>
                <dt>{dict.summary.sentAtUtc}</dt>
                <dd>
                  {new Date(receivedAt)
                    .toISOString()
                    .slice(0, 19)
                    .replace("T", " · ")}
                  Z
                </dd>
              </div>
            </dl>
            <div className={styles.actions}>
              <button
                type="button"
                className="button"
                onClick={() => {
                  setRawData({ ...emptyReport });
                  setIdentityTouched({});
                  setErrors({});
                  setReview(false);
                  setReceivedAt(null);
                  setSendError(false);
                  focusPanel();
                }}
              >
                {dict.summary.createAnother}
              </button>
              <a
                className="button button-secondary"
                href={PORTAL_LINKS.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                {dict.summary.visitPortal}
                <Icon name="external" size={16} />
              </a>
            </div>
          </section>
        ) : review ? (
          <section className={styles.review} aria-label={dict.review.aria}>
            <p className="muted">{dict.review.intro}</p>
            <dl className={styles.reviewGrid}>
              {[
                [dict.review.yourName, data.name],
                [dict.review.vatsimCid, data.cid],
                [dict.review.email, data.email],
                [dict.review.atcPosition, data.position],
                [dict.review.utcDateTime, observed],
                [
                  dict.review.rating,
                  `${dict.ratings[ratingIndex]} ${RATING_EMOJIS[ratingIndex]}`,
                ],
                [
                  dict.review.controller,
                  data.controllerName || dict.review.notProvided,
                ],
                [
                  dict.review.controllerCid,
                  data.controllerCid || dict.review.notProvidedCid,
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <h3>{dict.review.yourComments}</h3>
            <p className={styles.commentsPreview}>{data.comments}</p>
            <div className={styles.notice}>
              <Icon name="users" size={20} />
              <p>{dict.review.submissionNotice}</p>
            </div>
            {sendError && (
              <div className={styles.notice} role="alert">
                <Icon name="clock" size={20} />
                <p>
                  {dict.review.sendError}{" "}
                  <a
                    className={styles.supportLink}
                    href={PORTAL_LINKS.contact}
                    target={contactIsMailto ? undefined : "_blank"}
                    rel={contactIsMailto ? undefined : "noopener noreferrer"}
                  >
                    {dict.review.contactTeam}
                  </a>
                </p>
              </div>
            )}
            {sending && (
              <p className={styles.sendingStatus} role="status">
                {dict.review.sendingStatus}
              </p>
            )}
            <div className={styles.actions}>
              <button
                type="button"
                className="button button-secondary"
                disabled={sending}
                onClick={() => {
                  setReview(false);
                  focusPanel();
                }}
              >
                {dict.review.editDetails}
              </button>
              <button
                type="button"
                className="button"
                disabled={sending}
                onClick={sendReport}
              >
                {sending ? dict.review.sending : dict.review.submit}
                <Icon name="arrow" size={17} />
              </button>
            </div>
          </section>
        ) : (
          <form onSubmit={reviewReport} noValidate>
            <p className={styles.requiredNote}>{dict.form.requiredNote}</p>
            {Object.values(errors).some(Boolean) && (
              <p className={styles.errorSummary} role="alert">
                {dict.form.errorSummary}
              </p>
            )}
            <fieldset className={styles.section}>
              <legend>
                <span className={styles.sectionNumber}>01</span>
                {dict.form.section1Title}
              </legend>
              <p className={styles.sectionHint}>{dict.form.section1Hint}</p>
              <div className={styles.fields}>
                {field("cid", dict.form.cidLabel, {
                  inputMode: "numeric",
                  maxLength: 7,
                  placeholder: "1234567",
                  autoComplete: "off",
                })}
                {field("name", dict.form.nameLabel, {
                  autoComplete: "name",
                  maxLength: 120,
                  placeholder: dict.form.namePlaceholder,
                })}
                <div className={styles.full}>
                  {field("email", dict.form.emailLabel, {
                    type: "email",
                    autoComplete: "email",
                    maxLength: 254,
                    placeholder: dict.form.emailPlaceholder,
                  })}
                </div>
              </div>

              <div className={styles.identityBar}>
                <div className={styles.identityRow}>
                  {identityMatchesSaved ? (
                    <span className={styles.identitySavedBadge} role="status">
                      <Icon name="check" size={15} />
                      {dict.form.identitySavedLabel}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className={styles.identityButton}
                      disabled={!hasIdentityData(currentIdentity)}
                      onClick={handleSaveIdentity}
                    >
                      <Icon name="bookmark" size={15} />
                      {savedIdentity
                        ? dict.form.updateIdentityButton
                        : dict.form.saveIdentityButton}
                    </button>
                  )}
                  {savedIdentity && (
                    <button
                      type="button"
                      className={styles.identityClearButton}
                      onClick={handleClearIdentity}
                    >
                      {dict.form.clearIdentityButton}
                    </button>
                  )}
                </div>
                <p className={styles.identityHint}>
                  {dict.form.identityPrivacyHint}
                </p>
              </div>
            </fieldset>

            <fieldset className={styles.section}>
              <legend>
                <span className={styles.sectionNumber}>02</span>
                {dict.form.section2Title}
              </legend>
              <p className={styles.sectionHint}>{dict.form.section2Hint}</p>

              <div className={`${styles.field} ${styles.positionField}`}>
                <label htmlFor="report-position">
                  {dict.form.positionLabel}{" "}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="report-position"
                  name="position"
                  type="text"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={showSuggestions}
                  aria-controls={
                    showSuggestions ? "position-suggestions" : undefined
                  }
                  aria-activedescendant={
                    showSuggestions && activeSuggestion >= 0
                      ? `position-option-${activeSuggestion}`
                      : undefined
                  }
                  maxLength={40}
                  autoComplete="off"
                  placeholder="SBSP_TWR"
                  className={styles.callsign}
                  required
                  value={data.position}
                  onFocus={() => setPositionOpen(true)}
                  onBlur={() => {
                    setPositionOpen(false);
                    setActiveSuggestion(-1);
                  }}
                  onChange={(event) => {
                    update("position", event.target.value);
                    setPositionOpen(true);
                    setActiveSuggestion(-1);
                  }}
                  onKeyDown={handlePositionKeyDown}
                  aria-invalid={Boolean(errors.position)}
                  aria-describedby={
                    errors.position ? "error-position" : undefined
                  }
                />
                {showSuggestions && (
                  <ul
                    id="position-suggestions"
                    role="listbox"
                    aria-label={dict.form.positionSuggestionsAria}
                    className={styles.positionDropdown}
                  >
                    {positionSuggestions.map((pos, index) => (
                      <li
                        key={pos.callsign}
                        id={`position-option-${index}`}
                        role="option"
                        aria-selected={index === activeSuggestion}
                        className={
                          index === activeSuggestion
                            ? `${styles.positionOption} ${styles.positionOptionActive}`
                            : styles.positionOption
                        }
                        onMouseDown={(event) => {
                          event.preventDefault();
                          selectPosition(pos.callsign);
                        }}
                        onMouseEnter={() => setActiveSuggestion(index)}
                      >
                        <span className={styles.positionOptionMain}>
                          <strong className={styles.positionCallsign}>
                            {pos.callsign}
                          </strong>
                          <span className={styles.positionName}>{pos.name}</span>
                        </span>
                        {pos.freq && (
                          <span className={styles.positionFreq}>{pos.freq}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {errors.position && (
                  <p id="error-position" className={styles.error}>
                    {errors.position}
                  </p>
                )}
              </div>

              <div className={`${styles.fields} ${styles.controllerFields}`}>
                {field(
                  "controllerName",
                  dict.form.controllerNameLabel,
                  { maxLength: 120, autoComplete: "off" },
                  true,
                )}
                {field(
                  "controllerCid",
                  dict.form.controllerCidLabel,
                  { maxLength: 7, inputMode: "numeric", autoComplete: "off" },
                  true,
                )}
              </div>

              <div className={styles.timeBlock}>
                <div className={styles.timeHeader}>
                  <span>
                    <Icon name="clock" size={16} />
                    {dict.form.timeReference}
                  </span>
                  <button type="button" onClick={fillNow}>
                    {dict.form.useCurrentDateTime}
                  </button>
                </div>
                <div className={styles.fields}>
                  <DatePicker
                    id="report-date"
                    name="date"
                    label={dict.form.dateLabel}
                    value={data.date}
                    onChange={(value) => update("date", value)}
                    locale={lang === "en" ? "en-GB" : "pt-BR"}
                    timeZone="UTC"
                    labels={pickers.date}
                    required
                    error={errors.date}
                  />
                  <TimePicker
                    id="report-time"
                    name="time"
                    label={dict.form.timeLabel}
                    value={data.time}
                    onChange={(value) => update("time", value)}
                    locale={lang === "en" ? "en-GB" : "pt-BR"}
                    timeZone="UTC"
                    zoneLabel="UTC / Zulu"
                    labels={pickers.time}
                    required
                    error={errors.time}
                  />
                </div>
                <p className={styles.sectionHint}>{dict.form.utcHint}</p>
              </div>
            </fieldset>

            <fieldset className={styles.section}>
              <legend>
                <span className={styles.sectionNumber}>03</span>
                {dict.form.section3Title}
              </legend>
              <p className={styles.sectionHint}>
                {dict.form.section3Hint} *
              </p>
              <div className={styles.ratings}>
                {ATC_RATINGS.map((rating, index) => (
                  <label className={styles.rating} key={rating}>
                    <input
                      type="radio"
                      name="rating"
                      id={index === 0 ? "report-rating" : undefined}
                      value={rating}
                      required
                      checked={data.rating === rating}
                      onChange={() => update("rating", rating)}
                      aria-describedby={
                        errors.rating ? "error-rating" : undefined
                      }
                    />
                    <span>
                      <span className={styles.ratingStars} aria-hidden="true">
                        {Array.from({ length: 4 - index }, (_, i) => (
                          <Icon name="star" size={14} key={i} />
                        ))}
                      </span>
                      <strong>{dict.ratings[index]}</strong>
                    </span>
                  </label>
                ))}
              </div>
              {errors.rating && (
                <p id="error-rating" className={styles.error}>
                  {errors.rating}
                </p>
              )}
              <div className={styles.field}>
                <label htmlFor="report-comments">
                  {dict.form.commentsLabel}{" "}
                  <span aria-hidden="true">*</span>
                </label>
                <p id="comments-hint" className={styles.sectionHint}>
                  {dict.form.commentsHint}
                </p>
                <textarea
                  id="report-comments"
                  name="comments"
                  rows={6}
                  required
                  maxLength={5000}
                  value={data.comments}
                  onChange={(event) => update("comments", event.target.value)}
                  aria-invalid={Boolean(errors.comments)}
                  aria-describedby={
                    "comments-hint" +
                    (errors.comments ? " error-comments" : "")
                  }
                  placeholder={dict.form.commentsPlaceholder}
                />
                <span className={styles.counter}>
                  {numberFormatter.format(data.comments.length)} /{" "}
                  {numberFormatter.format(5000)}
                </span>
                {errors.comments && (
                  <p id="error-comments" className={styles.error}>
                    {errors.comments}
                  </p>
                )}
              </div>
            </fieldset>

            <div className={styles.formFooter}>
              <p>{dict.form.footerHint}</p>
              <button type="submit" className="button">
                {dict.form.reviewButton}
                <Icon name="arrow" size={17} />
              </button>
            </div>
          </form>
        )}
      </div>

      <aside className={styles.sidebar}>
        <div className={styles.strip}>
          <div className={styles.stripHeader}>
            <Icon name="tower" size={20} />
            <span>VATBRZ / ATC</span>
            <span className={styles.draft}>
              {receivedAt ? dict.sidebar.sent : dict.sidebar.draft}
            </span>
          </div>
          <span className={styles.stripLabel}>
            {dict.sidebar.positionLabel}
          </span>
          <strong className={styles.position}>
            {data.position.toUpperCase() || "––––_–––"}
          </strong>
          <div className={styles.stripDetail}>
            <span>{dict.sidebar.observation}</span>
            <strong>{observed}</strong>
          </div>
          <div className={styles.stripDetail}>
            <span>{dict.sidebar.rating}</span>
            <strong className={styles.ratingValue}>
              {ratingIndex >= 0 ? (
                <>
                  <span>{dict.ratings[ratingIndex]}</span>
                  <span className={styles.ratingEmoji} aria-hidden="true">
                    {RATING_EMOJIS[ratingIndex]}
                  </span>
                </>
              ) : (
                dict.sidebar.notSelected
              )}
            </strong>
          </div>
          <div className={styles.progressText}>
            <span>{dict.sidebar.completion}</span>
            <span>
              {completed} / {REQUIRED_FIELDS.length}
            </span>
          </div>
          <progress
            className={styles.progress}
            max={REQUIRED_FIELDS.length}
            value={completed}
            aria-label={dict.sidebar.progressAria}
          />
        </div>

        <div className={styles.guidance}>
          <span className="eyebrow">{dict.sidebar.guidanceEyebrow}</span>
          <h3>{dict.sidebar.guidanceTitle}</h3>
          <ul>
            {dict.sidebar.guidanceItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className={styles.privacy}>
            <Icon name="users" size={20} />
            <p>{dict.sidebar.privacyNote}</p>
          </div>
          <a
            href={PORTAL_LINKS.contact}
            target={contactIsMailto ? undefined : "_blank"}
            rel={contactIsMailto ? undefined : "noopener noreferrer"}
          >
            {dict.sidebar.contactLink} <Icon name="arrow" size={15} />
          </a>
        </div>
      </aside>
    </div>
  );
}
