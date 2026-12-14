import styles from "./AppointmentSearch.module.css";

export function AppointmentSearch({ searchPhone, setSearchPhone, onClose, onSearch, isSearching = false }) {
    return (
        <div className={styles.appointment_search}>
            <button
                type="button"
                aria-label="Close appointment search"
                className={styles.close_appointment_search_btn}
                onClick={onClose}
            >
                <span className={styles.appointment_search_icon}>-</span>
            </button>
            <label htmlFor="appointment-phone-search">find your appointment</label>
            <input
                id="appointment-phone-search"
                type="tel"
                inputMode="numeric"
                placeholder="enter phone number"
                maxLength={9}
                value={searchPhone}
                onChange={(event) => setSearchPhone(event.target.value.replace(/\D/g, ""))}
            />
            <p className={styles.appointment_search_format}>
                069/067/068 XXX XXX format
            </p>
            <button
                type="button"
                onClick={onSearch}
                className={styles.search_appointment_btn}
                disabled={isSearching}
            >
                {isSearching ? "Searching..." : "Search"}
            </button>
        </div>
    );
}