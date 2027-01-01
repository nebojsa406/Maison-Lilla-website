import styles from "./Services.module.css";
import placeholderImg from "../../../assets/cardImgTest.webp";
import { Link, useOutletContext } from "react-router-dom";

export default function Services() {
  const { services = [] } = useOutletContext();
  console.log(services[0]?.services);

  return (
    <section className={styles.service_section}>
      <p>made for you</p>
      <h2>services we offer</h2>
      <div className={styles.service_card_div}>
        {services.length !== 0 ? services[0]?.services.slice(0, 4).map((item) => (
          <ServiceCard key={item._id} headline={item.headline} mainImage={item.mainImage.url} shortDescription={item.shortDescription} time={item.time} price={item.price} />
        )): <>no services loaded</>}
      </div>
    </section>
  );
}

function ServiceCard({headline, mainImage, shortDescription, time, price}) {
  return (
    <Link to={"/services"} className={styles.service_card}>
      <h2>{headline}</h2>
      <img className={styles.card_img} src={mainImage} />
      <p className={styles.card_sub_txt}>{shortDescription}</p>
      <p>{time}</p>
      <p>{price}</p>
    </Link>
  );
}
