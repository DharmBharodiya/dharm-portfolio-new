import { site, socials } from "@/content/site";
import { pastel } from "@/lib/pastels";
import styles from "./Contact.module.css";
import ContactForm from "./ContactForm";
import KissCursor from "./KissCursor";

export default function Contact() {
  return (
    <KissCursor id="contact" className={`rv ${styles.contact}`}>
      <div className={styles.text}>
        <span className="label">[06] contact</span>
        <h2 className={styles.title}>
          Let&apos;s make <em className="serif">something</em> good.
        </h2>
        <p className={styles.body}>{site.availability}</p>
        <div className={styles.socials}>
          {socials.map((social) => (
            <a
              key={social.name}
              href={social.href}
              className={`row ${styles.social}`}
            >
              <span
                className={styles.dot}
                style={{ background: pastel(social.color) }}
              />
              <span>{social.name}</span>
              <span className={styles.handle}>{social.handle} ↗</span>
            </a>
          ))}
        </div>
      </div>
      <ContactForm />
    </KissCursor>
  );
}
