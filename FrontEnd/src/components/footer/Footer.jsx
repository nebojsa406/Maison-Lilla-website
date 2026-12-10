import styles from "./Footer.module.css";
import { Link } from 'react-router-dom'
import { useEffect, useState } from "react";

export default function Footer() {
        const [address, setAddress] = useState("Josipa Broza 14");
        const [contactNum, setContactNum] = useState("068 442 443");
        const [contactEmail, setContactEmail] = useState("info-MaisonLilla01@gmail.com");
        const [workingDays, setWorkingDays] = useState(["monday", "friday"]);
        const [notWorkingDays, setNotWorkingDays] = useState(["saturaday", "sunday"]);
        const [workingTime, setWorkingTime] = useState(["8 am", "10:30 pm"]);
    
        // useEffect(() => {
        //     const loadLocation = async () => {
        //         try {
        //             const data = await getLocation();
        //             const dataUnwraped = data.services[0];
    
        //             setAddress(dataUnwraped.address);
        //             setContactNum(dataUnwraped.contactNum);
        //             setContactEmail(dataUnwraped.contactEmail);
        //             setWorkingDays(dataUnwraped.workingDays);
        //             setNotWorkingDays(dataUnwraped.notWorkingDays);
        //             setWorkingTime(dataUnwraped.workingTime);
                    
        //         } catch (error) {
        //             console.error("Failed to load location data:", error);
        //         }
        //     };
    
        //     loadLocation();
        // }, []);

    return (
        <footer className={styles.footer}>
            <div className={styles.footer_content}>
                {/* Left Section */}
                <div className={styles.footer_logo_section}>
                    <div className={styles.footer_logo_section_inner}>
                        <div className={styles.footer_logo}>
                            M/L beauty
                        </div>
                        <div className={styles.footer_logo_text}>
                            <h2 className={styles.footer_title}>Maison Lilla</h2>
                            <p className={styles.footer_subtitle}>BARBERSHOP · EST. 2018</p>
                        </div>
                    </div>
                    
                    <p className={styles.footer_description}>
                        A neighborhood barbershop for people.
                        Our Email: {contactEmail}
                    </p>
                </div>

                {/* Middle Sections */}
                <div className={styles.footer_section}>
                    <h3 className={styles.footer_heading}>VISIT</h3>
                    <p className={styles.footer_text}>{address}</p>
                    <p className={styles.footer_text}>First floor, Midtown</p>
                    <Link to="/location" className={styles.footer_link}>Get directions →</Link>
                </div>

                <div className={styles.footer_section}>
                    <h3 className={styles.footer_heading}>HOURS</h3>
                    <p className={styles.footer_text}>{workingDays[0]} - {workingDays[1]}: {workingTime[0]} - {workingTime[1]}</p>
                    <p className={styles.footer_text}>{notWorkingDays[0]} - {notWorkingDays[1]}: Closed</p>
                    <p className={styles.footer_text}>call us: {contactNum}</p>
                </div>

                {/* Right Section */}
                <div className={styles.footer_section}>
                    <h3 className={styles.footer_heading}>SHOP</h3>
                    <Link to="/gallery" className={styles.footer_link}>Gallery →</Link>
                    <Link to="/services" className={styles.footer_link}>Services →</Link>
                    <Link to="/booking" className={styles.footer_link}>Book appointment →</Link>
                </div>
            </div>

            {/* Bottom Footer */}
            <div className={styles.footer_bottom}>
                <p className={styles.footer_copyright}>© 2026 Maison Lilla</p>
                <p className={styles.footer_tagline}>DESIGNED FOR THE COMFORTABLE SEATING, NOT THE QUEUE</p>
            </div>
        </footer>
    );
}
