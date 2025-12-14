--
-- PostgreSQL database dump
--

\restrict fMZdT80lQnAjfpfXdxe2zkkXST5H2yJJDP0d33OCsFuxbCVgcOKEoOkMgpO4ZBk

-- Dumped from database version 16.11
-- Dumped by pg_dump version 16.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer NOT NULL,
    appointment_date date NOT NULL,
    appointment_time time without time zone NOT NULL,
    duration_minutes integer,
    reason text,
    status character varying(50),
    notes text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: appointments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.appointments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: appointments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.appointments_id_seq OWNED BY public.appointments.id;


--
-- Name: doctors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctors (
    id integer NOT NULL,
    doctor_id character varying(50) NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    specialization character varying(100) NOT NULL,
    phone character varying(20),
    email character varying(100),
    office_location character varying(200),
    consultation_fee integer,
    availability character varying(500),
    created_at timestamp without time zone
);


--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: emergency_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.emergency_alerts (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    alert_type character varying(100) NOT NULL,
    severity character varying(20) NOT NULL,
    location character varying(500),
    description text,
    status character varying(50),
    ambulance_requested boolean,
    ambulance_eta integer,
    responder_name character varying(100),
    created_at timestamp without time zone,
    resolved_at timestamp without time zone
);


--
-- Name: emergency_alerts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.emergency_alerts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: emergency_alerts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.emergency_alerts_id_seq OWNED BY public.emergency_alerts.id;


--
-- Name: lab_results; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lab_results (
    id integer NOT NULL,
    medical_record_id integer NOT NULL,
    test_name character varying(200) NOT NULL,
    test_date timestamp without time zone NOT NULL,
    result_value character varying(200),
    unit character varying(50),
    reference_range character varying(100),
    status character varying(50),
    notes text,
    created_at timestamp without time zone
);


--
-- Name: lab_results_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.lab_results_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: lab_results_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.lab_results_id_seq OWNED BY public.lab_results.id;


--
-- Name: medical_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medical_records (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer NOT NULL,
    visit_date timestamp without time zone NOT NULL,
    diagnosis text NOT NULL,
    symptoms text,
    treatment text,
    notes text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: medical_records_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medical_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medical_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medical_records_id_seq OWNED BY public.medical_records.id;


--
-- Name: patients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patients (
    id integer NOT NULL,
    medical_id character varying(50) NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    date_of_birth date NOT NULL,
    gender character varying(10),
    blood_type character varying(5),
    phone character varying(20),
    email character varying(100),
    address text,
    emergency_contact_name character varying(100),
    emergency_contact_phone character varying(20),
    insurance_provider character varying(100),
    insurance_number character varying(50),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: patients_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.patients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: patients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.patients_id_seq OWNED BY public.patients.id;


--
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prescriptions (
    id integer NOT NULL,
    medical_record_id integer NOT NULL,
    medication_name character varying(200) NOT NULL,
    dosage character varying(100) NOT NULL,
    frequency character varying(100) NOT NULL,
    duration character varying(100) NOT NULL,
    instructions text,
    created_at timestamp without time zone
);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.prescriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: prescriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.prescriptions_id_seq OWNED BY public.prescriptions.id;


--
-- Name: appointments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments ALTER COLUMN id SET DEFAULT nextval('public.appointments_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: emergency_alerts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.emergency_alerts ALTER COLUMN id SET DEFAULT nextval('public.emergency_alerts_id_seq'::regclass);


--
-- Name: lab_results id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_results ALTER COLUMN id SET DEFAULT nextval('public.lab_results_id_seq'::regclass);


--
-- Name: medical_records id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records ALTER COLUMN id SET DEFAULT nextval('public.medical_records_id_seq'::regclass);


--
-- Name: patients id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients ALTER COLUMN id SET DEFAULT nextval('public.patients_id_seq'::regclass);


--
-- Name: prescriptions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions ALTER COLUMN id SET DEFAULT nextval('public.prescriptions_id_seq'::regclass);


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointments (id, patient_id, doctor_id, appointment_date, appointment_time, duration_minutes, reason, status, notes, created_at, updated_at) FROM stdin;
12	2	2	2025-12-15	10:00:00	30	Consultation cardiaque	Scheduled	\N	2025-12-10 22:06:00.015428	2025-12-10 22:06:00.015434
13	3	3	2025-12-16	14:30:00	30	Suivi pediatrique	Scheduled	\N	2025-12-10 22:06:00.015436	2025-12-10 22:06:00.015437
14	5	4	2025-12-18	09:00:00	30	Consultation generale	Scheduled	\N	2025-12-10 22:06:00.015439	2025-12-10 22:06:00.01544
15	6	2	2025-12-20	11:00:00	30	Controle medical	Scheduled	\N	2025-12-10 22:06:00.015441	2025-12-10 22:06:00.015442
16	7	5	2025-12-22	15:00:00	30	Consultation dermatologique	Scheduled	\N	2025-12-10 22:06:00.015443	2025-12-10 22:06:00.015444
17	8	3	2025-12-25	10:30:00	30	Suivi medical	Scheduled	\N	2025-12-10 22:06:00.015445	2025-12-10 22:06:00.015446
18	5	4	2025-12-25	08:08:00	30	fez	Scheduled	\N	2025-12-10 22:06:40.103279	2025-12-10 22:06:40.103295
\.


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctors (id, doctor_id, first_name, last_name, specialization, phone, email, office_location, consultation_fee, availability, created_at) FROM stdin;
2	D001	Sami	Jemli	Cardiologie	71-111-222	sami.jemli@hospital.tn	\N	\N	\N	2025-12-10 22:03:29.673887
3	D002	Fatma	Mhiri	Pediatrie	71-222-333	fatma.mhiri@hospital.tn	\N	\N	\N	2025-12-10 22:03:29.673893
4	D003	Ahmed	Mansour	Medecine Generale	71-333-444	ahmed.mansour@hospital.tn	\N	\N	\N	2025-12-10 22:03:29.673894
5	D004	Salma	Gharbi	Dermatologie	71-444-555	salma.gharbi@hospital.tn	\N	\N	\N	2025-12-10 22:03:29.673895
\.


--
-- Data for Name: emergency_alerts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.emergency_alerts (id, patient_id, alert_type, severity, location, description, status, ambulance_requested, ambulance_eta, responder_name, created_at, resolved_at) FROM stdin;
\.


--
-- Data for Name: lab_results; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.lab_results (id, medical_record_id, test_name, test_date, result_value, unit, reference_range, status, notes, created_at) FROM stdin;
\.


--
-- Data for Name: medical_records; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medical_records (id, patient_id, doctor_id, visit_date, diagnosis, symptoms, treatment, notes, created_at, updated_at) FROM stdin;
1	2	2	2025-11-15 00:00:00	Hypertension art├⌐rielle	\N	Amlodipine 5mg/jour, r├⌐gime faible en sel	\N	2025-12-10 22:12:54.91077	2025-12-10 22:12:54.910773
2	2	2	2025-10-05 00:00:00	Consultation de suivi	\N	Contr├┤le de la tension art├⌐rielle	\N	2025-12-10 22:12:54.910774	2025-12-10 22:12:54.910774
3	5	4	2025-12-01 00:00:00	Examen g├⌐n├⌐ral	\N	Bilan de sant├⌐ complet, tout est normal	\N	2025-12-10 22:12:54.910775	2025-12-10 22:12:54.910777
4	6	3	2025-11-20 00:00:00	Grippe saisonni├¿re	\N	Repos, parac├⌐tamol 1g 3x/jour	\N	2025-12-10 22:12:54.910778	2025-12-10 22:12:54.910779
5	7	5	2025-11-10 00:00:00	Dermatite de contact	\N	Cr├¿me cortico├»de, ├⌐viter allerg├¿nes	\N	2025-12-10 22:12:54.910779	2025-12-10 22:12:54.910779
6	5	2	2025-12-10 22:25:52.836085	errzr	\N	rzeee	\N	2025-12-10 22:25:52.839276	2025-12-10 22:25:52.839279
7	3	2	2025-12-10 22:28:08.106099	err	\N	rrrr	\N	2025-12-10 22:28:08.107467	2025-12-10 22:28:08.107472
8	7	2	2025-12-10 22:31:13.420423	err	\N	ggggggggg	\N	2025-12-10 22:31:13.421678	2025-12-10 22:31:13.421683
\.


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.patients (id, medical_id, first_name, last_name, date_of_birth, gender, blood_type, phone, email, address, emergency_contact_name, emergency_contact_phone, insurance_provider, insurance_number, created_at, updated_at) FROM stdin;
2	P002	Sarah	Smith	1985-08-22	Female	B+	555-0201	sarah.smith@email.com	456 Oak Ave	\N	\N	\N	\N	2025-12-10 21:55:49.651685	2025-12-10 21:55:49.651695
3	P003	Robert	Johnson	1978-03-10	Male	O+	555-0301	robert.j@email.com	789 Pine Rd	\N	\N	\N	\N	2025-12-10 21:55:49.690034	2025-12-10 21:55:49.690046
5	P004	Mahdi	Jenhani	1995-03-20	Male	O+	555-0401	mahdi.jenhani@email.com	Tunis, Tunisia	\N	\N	\N	\N	2025-12-10 22:01:31.848745	2025-12-10 22:01:31.84875
6	P005	Amira	Ben Salem	1988-07-12	Female	A+	71-123-456	amira.bensalem@email.tn	Avenue Habib Bourguiba, Tunis	\N	\N	\N	\N	2025-12-10 22:02:12.476818	2025-12-10 22:02:12.47684
7	P006	Youssef	Trabelsi	1992-11-28	Male	B+	71-234-567	youssef.trabelsi@email.tn	Rue de la Liberte, Sfax	\N	\N	\N	\N	2025-12-10 22:02:12.620089	2025-12-10 22:02:12.620095
8	P007	Leila	Karray	1985-04-15	Female	O-	71-345-678	leila.karray@email.tn	Boulevard 7 Novembre, Sousse	\N	\N	\N	\N	2025-12-10 22:02:12.870997	2025-12-10 22:02:12.871004
\.


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.prescriptions (id, medical_record_id, medication_name, dosage, frequency, duration, instructions, created_at) FROM stdin;
\.


--
-- Name: appointments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.appointments_id_seq', 18, true);


--
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctors_id_seq', 5, true);


--
-- Name: emergency_alerts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.emergency_alerts_id_seq', 1, false);


--
-- Name: lab_results_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.lab_results_id_seq', 1, false);


--
-- Name: medical_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medical_records_id_seq', 8, true);


--
-- Name: patients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.patients_id_seq', 8, true);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.prescriptions_id_seq', 1, false);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: emergency_alerts emergency_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.emergency_alerts
    ADD CONSTRAINT emergency_alerts_pkey PRIMARY KEY (id);


--
-- Name: lab_results lab_results_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_results
    ADD CONSTRAINT lab_results_pkey PRIMARY KEY (id);


--
-- Name: medical_records medical_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_pkey PRIMARY KEY (id);


--
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- Name: prescriptions prescriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_pkey PRIMARY KEY (id);


--
-- Name: ix_appointments_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_appointments_id ON public.appointments USING btree (id);


--
-- Name: ix_doctors_doctor_id; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_doctors_doctor_id ON public.doctors USING btree (doctor_id);


--
-- Name: ix_doctors_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_doctors_id ON public.doctors USING btree (id);


--
-- Name: ix_emergency_alerts_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_emergency_alerts_id ON public.emergency_alerts USING btree (id);


--
-- Name: ix_lab_results_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_lab_results_id ON public.lab_results USING btree (id);


--
-- Name: ix_medical_records_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_medical_records_id ON public.medical_records USING btree (id);


--
-- Name: ix_patients_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_patients_id ON public.patients USING btree (id);


--
-- Name: ix_patients_medical_id; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_patients_medical_id ON public.patients USING btree (medical_id);


--
-- Name: ix_prescriptions_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_prescriptions_id ON public.prescriptions USING btree (id);


--
-- Name: appointments appointments_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: appointments appointments_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: emergency_alerts emergency_alerts_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.emergency_alerts
    ADD CONSTRAINT emergency_alerts_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: lab_results lab_results_medical_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_results
    ADD CONSTRAINT lab_results_medical_record_id_fkey FOREIGN KEY (medical_record_id) REFERENCES public.medical_records(id);


--
-- Name: medical_records medical_records_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: medical_records medical_records_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: prescriptions prescriptions_medical_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_medical_record_id_fkey FOREIGN KEY (medical_record_id) REFERENCES public.medical_records(id);


--
-- PostgreSQL database dump complete
--

\unrestrict fMZdT80lQnAjfpfXdxe2zkkXST5H2yJJDP0d33OCsFuxbCVgcOKEoOkMgpO4ZBk

