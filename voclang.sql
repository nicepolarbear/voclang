-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 24, 2026 at 03:03 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `voclang`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `activity_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `time_spent_seconds` int(11) DEFAULT 0,
  `xp_gained` int(11) DEFAULT 0,
  `words_learned` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `activity_date`, `created_at`, `time_spent_seconds`, `xp_gained`, `words_learned`) VALUES
(1, 3, '2026-03-03', '2026-03-03 08:08:38', 0, 0, 0),
(2, 4, '2026-03-03', '2026-03-03 08:10:49', 10, 0, 0),
(5, 4, '2026-03-20', '2026-03-20 14:17:14', 29, 0, 0),
(13, 4, '2026-03-21', '2026-03-21 14:33:56', 165, 0, 0),
(59, 6, '2026-04-24', '2026-04-23 23:14:54', 1040, 0, 0);

-- --------------------------------------------------------

--
-- Table structure for table `friends`
--

CREATE TABLE `friends` (
  `user_id` int(11) NOT NULL,
  `friend_id` int(11) NOT NULL,
  `status` enum('pending','accepted') DEFAULT 'pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `hourly_logs`
--

CREATE TABLE `hourly_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `log_date` date NOT NULL,
  `log_hour` tinyint(4) NOT NULL,
  `xp_gained` int(11) DEFAULT 0,
  `time_spent_seconds` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `hourly_logs`
--

INSERT INTO `hourly_logs` (`id`, `user_id`, `log_date`, `log_hour`, `xp_gained`, `time_spent_seconds`) VALUES
(1, 6, '2026-04-24', 1, 0, 1040);

-- --------------------------------------------------------

--
-- Table structure for table `public_words`
--

CREATE TABLE `public_words` (
  `id` int(11) NOT NULL,
  `list_id` int(11) NOT NULL,
  `word_1` varchar(255) NOT NULL,
  `word_2` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `public_words`
--

INSERT INTO `public_words` (`id`, `list_id`, `word_1`, `word_2`) VALUES
(561, 1, 'wieczór', 'der Abend'),
(562, 1, 'ale', 'aber'),
(563, 1, 'zależny', 'abhängig'),
(564, 1, 'odjazd', 'die Abfahrt'),
(565, 1, 'zamiar', 'die Absicht'),
(566, 1, 'uwaga', 'die Achtung'),
(567, 1, 'adres', 'die Adresse'),
(568, 1, 'wszystko', 'alles'),
(569, 1, 'sam', 'allein'),
(570, 1, 'stary', 'alt'),
(571, 1, 'urząd', 'das Amt'),
(572, 1, 'początek', 'der Anfang'),
(573, 1, 'oferta', 'das Angebot'),
(574, 1, 'strach', 'die Angst'),
(575, 1, 'odpowiedź', 'die Antwort'),
(576, 1, 'apteka', 'die Apotheke'),
(577, 1, 'praca', 'die Arbeit'),
(578, 1, 'bezrobotny', 'arbeitslos'),
(579, 1, 'zły', 'ärgerlich'),
(580, 1, 'biedny', 'arm'),
(581, 1, 'rodzaj', 'die Art'),
(582, 1, 'lekarz', 'der Arzt'),
(583, 1, 'także', 'auch'),
(584, 1, 'na', 'auf'),
(585, 1, 'zadanie', 'die Aufgabe'),
(586, 1, 'oko', 'das Auge'),
(587, 1, 'sierpień', 'der August'),
(588, 1, 'wycieczka', 'der Ausflug'),
(589, 1, 'wyjście', 'der Ausgang'),
(590, 1, 'wyjątek', 'die Ausnahme'),
(591, 1, 'zagranica', 'das Ausland'),
(592, 1, 'widok', 'die Aussicht'),
(593, 1, 'auto', 'das Auto'),
(594, 1, 'kolej; tor; droga', 'die Bahn'),
(595, 1, 'dworzec', 'der Bahnhof'),
(596, 1, 'wkrótce', 'bald'),
(597, 1, 'balkon', 'der Balkon'),
(598, 1, 'bank', 'die Bank'),
(599, 1, 'bar', 'die Bar'),
(600, 1, 'brzuch', 'der Bauch'),
(601, 1, 'drzewo', 'der Baum'),
(602, 1, 'urzędnik', 'der Beamte'),
(603, 1, 'znaczenie', 'die Bedeutung'),
(604, 1, 'noga', 'das Bein'),
(605, 1, 'przykład', 'das Beispiel'),
(606, 1, 'znany', 'bekannt'),
(607, 1, 'zawód', 'der Beruf'),
(608, 1, 'wizyta', 'der Besuch'),
(609, 1, 'beton', 'der Beton'),
(610, 1, 'łóżko', 'das Bett'),
(611, 2, 'piwo', 'das Bier'),
(612, 2, 'obraz', 'das Bild'),
(613, 2, 'tani', 'billig'),
(614, 2, 'gruszka', 'die Birne'),
(615, 2, 'proszę', 'bitte'),
(616, 2, 'blady', 'blass'),
(617, 2, 'liść', 'das Blatt'),
(618, 2, 'niebieski', 'blau'),
(619, 2, 'ołówek', 'der Bleistift'),
(620, 2, 'spojrzenie', 'der Blick'),
(621, 2, 'jasny', 'blond'),
(622, 2, 'krew', 'das Blut'),
(623, 2, 'kwiatek', 'die Blume'),
(624, 2, 'bluzka', 'die Bluse'),
(625, 2, 'podłoga', 'der Boden'),
(626, 2, 'fasola', 'die Bohne'),
(627, 2, 'pieczeń', 'der Braten'),
(628, 2, 'brązowy', 'braun'),
(629, 2, 'list', 'der Brief'),
(630, 2, 'okulary', 'die Brille'),
(631, 2, 'chleb', 'das Brot'),
(632, 2, 'bułka', 'das Brötchen'),
(633, 2, 'brat', 'der Bruder'),
(634, 2, 'most', 'die Brücke'),
(635, 2, 'pierś', 'die Brust'),
(636, 2, 'książka', 'das Buch'),
(637, 2, 'autobus', 'der Bus'),
(638, 2, 'masło', 'die Butter'),
(639, 2, 'kawiarnia', 'das Café'),
(640, 2, 'szansa', 'die Chance'),
(641, 2, 'charakter', 'der Charakter'),
(642, 2, 'szef', 'der Chef'),
(643, 2, 'chór', 'der Chor'),
(644, 2, 'clown', 'der Clown'),
(645, 2, 'komputer', 'der Computer'),
(646, 2, 'kuzyn', 'der Cousin'),
(647, 2, 'kuzynka', 'die Cousine'),
(648, 2, 'dach', 'das Dach'),
(649, 2, 'wtedy', 'damals'),
(650, 2, 'podziękowanie', 'der Dank'),
(651, 2, 'potem', 'dann'),
(652, 2, 'data', 'das Datum'),
(653, 2, 'trwanie', 'die Dauer'),
(654, 2, 'grudzień', 'der Dezember'),
(655, 2, 'koc', 'die Decke'),
(656, 2, 'demokracja', 'die Demokratie'),
(657, 2, 'myśl', 'der Gedanke'),
(658, 2, 'wtorek', 'der Dienstag'),
(659, 2, 'rzecz', 'das Ding'),
(660, 2, 'czwartek', 'der Donnerstag'),
(661, 3, 'wieś', 'das Dorf'),
(662, 3, 'tam', 'dort'),
(663, 3, 'puszka', 'die Dose'),
(664, 3, 'drut', 'der Draht'),
(665, 3, 'na zewnątrz', 'draußen'),
(666, 3, 'presja', 'der Druck'),
(667, 3, 'ciemny', 'dunkel'),
(668, 3, 'przez', 'durch'),
(669, 3, 'prysznic', 'die Dusche'),
(670, 3, 'spragniony', 'durstig'),
(671, 3, 'narożnik', 'die Ecke'),
(672, 3, 'szlachetny', 'edel'),
(673, 3, 'żona', 'die Ehefrau'),
(674, 3, 'mąż', 'der Ehemann'),
(675, 3, 'honor', 'die Ehre'),
(676, 3, 'jajo', 'das Ei'),
(677, 3, 'własny', 'eigen'),
(678, 3, 'pośpiech', 'die Eile'),
(679, 3, 'jeden', 'ein'),
(680, 3, 'wejście', 'der Eingang'),
(681, 3, 'zakupy', 'der Einkauf'),
(682, 3, 'zaproszenie', 'die Einladung'),
(683, 3, 'raz', 'einmal'),
(684, 3, 'lód; lody', 'das Eis'),
(685, 3, 'słoń', 'der Elefant'),
(686, 3, 'rodzice', 'die Eltern'),
(687, 3, 'koniec', 'das Ende'),
(688, 3, 'wąski', 'eng'),
(689, 3, 'wnuk', 'der Enkel'),
(690, 3, 'kaczka', 'die Ente'),
(691, 3, 'wymówka', 'die Entschuldigung'),
(692, 3, 'wynik', 'das Ergebnis'),
(693, 3, 'odpoczynek', 'die Erholung'),
(694, 3, 'pamiątka; wspomnienie', 'die Erinnerung'),
(695, 3, 'przeziębienie', 'die Erkältung'),
(696, 3, 'pozwolenie', 'die Erlaubnis'),
(697, 3, 'poważny', 'ernst'),
(698, 3, 'pierwszy', 'erst'),
(699, 3, 'opowiadanie', 'die Erzählung'),
(700, 3, 'jedzenie', 'das Essen'),
(701, 3, 'ocet', 'der Essig'),
(702, 3, 'coś', 'etwas'),
(703, 3, 'fabryka', 'die Fabrik'),
(704, 3, 'kierowca', 'der Fahrer'),
(705, 3, 'rower', 'das Fahrrad'),
(706, 3, 'jazda', 'die Fahrt'),
(707, 3, 'spadek', 'der Fall'),
(708, 3, 'rodzina', 'die Familie'),
(709, 3, 'kolor', 'die Farbe'),
(710, 3, 'luty', 'der Februar'),
(711, 4, 'że', 'dass'),
(713, 4, 'kciuk', 'der Daumen'),
(715, 4, 'twój', 'dein'),
(716, 4, 'twoja', 'deine'),
(718, 4, 'myśleć', 'denken'),
(719, 4, 'deser', 'das Dessert'),
(721, 4, 'cię, ciebie', 'dich'),
(722, 4, 'gruby', 'dick'),
(723, 4, 'większość', 'die meisten'),
(724, 4, 'służyć', 'dienen'),
(726, 4, 'ten', 'dieser'),
(727, 4, 'ta; ci; te', 'diese'),
(728, 4, 'to', 'dieses'),
(729, 4, 'tobie, ci', 'dir'),
(730, 4, 'prosto, bezpośrednio', 'direkt'),
(731, 4, 'dystans', 'die Distanz'),
(732, 4, 'grzmot', 'der Donner'),
(734, 4, 'podwójne', 'doppelt'),
(738, 4, 'trzy', 'drei'),
(739, 4, 'trzydzieści', 'dreißig'),
(740, 4, 'trzynaście', 'dreizehn'),
(741, 4, 'wewnątrz', 'drinnen'),
(742, 4, 'naciskać', 'drücken'),
(744, 4, 'ty', 'du'),
(746, 4, 'chudy', 'dünn'),
(748, 4, 'średnia', 'der Durchschnitt'),
(749, 4, 'pragnienie', 'der Durst'),
(753, 4, 'raczej', 'eher'),
(755, 4, 'dąb', 'die Eiche'),
(757, 4, 'właściwie', 'eigentlich'),
(759, 4, 'inny', 'ein anderer'),
(760, 4, 'prosty; łatwy', 'einfach'),
(762, 5, 'kilka, parę', 'einige'),
(763, 5, 'zaprosić', 'einladen'),
(765, 5, 'wchodzić', 'eintreten'),
(767, 5, 'żelazo', 'das Eisen'),
(768, 5, 'lody (produkt)', 'die Eiscreme'),
(770, 5, 'jedenaście', 'elf'),
(771, 5, 'łokieć', 'der Ellbogen'),
(773, 5, 'nareszcie', 'endlich'),
(775, 5, 'odkryć', 'entdecken'),
(777, 5, 'wzdłuż', 'entlang'),
(778, 5, 'decydować', 'entscheiden'),
(779, 5, 'rozczarowany', 'enttäuscht'),
(780, 5, 'on', 'er'),
(781, 5, 'groch', 'die Erbse'),
(782, 5, 'truskawka', 'die Erdbeere'),
(783, 5, 'ziemia', 'die Erde'),
(784, 5, 'wyjaśniać', 'erklären'),
(785, 5, 'pozwalać', 'erlauben'),
(786, 5, 'osiągnąć', 'erreichen'),
(787, 5, 'obudzić się', 'erwachen'),
(788, 5, 'dorosły', 'erwachsen'),
(789, 5, 'rozważać', 'erwägen'),
(790, 5, 'opowiadać', 'erzählen'),
(791, 5, 'ono; to', 'es'),
(792, 5, 'jest, istnieje', 'es gibt'),
(793, 5, 'osioł', 'der Esel'),
(794, 5, 'jeść', 'essen'),
(795, 5, 'jadalnia', 'das Esszimmer'),
(796, 5, 'około', 'etwa'),
(798, 5, 'wasz, wasza, wasze', 'euer'),
(800, 5, 'nić', 'der Faden'),
(801, 5, 'zdolny', 'fähig'),
(802, 5, 'bilet', 'die Fahrkarte'),
(804, 5, 'winda', 'der Fahrstuhl'),
(805, 5, 'dowód rejestracyjny', 'der Fahrzeugschein'),
(807, 5, 'spadać', 'fallen'),
(808, 5, 'błędny, fałszywy', 'falsch'),
(810, 5, 'złapać', 'fangen'),
(812, 6, 'prawie', 'fast'),
(814, 6, 'błąd', 'der Fehler'),
(815, 6, 'drobny; fajny', 'fein'),
(816, 6, 'wróg', 'der Feind'),
(817, 6, 'okno', 'das Fenster'),
(818, 6, 'ferie', 'die Ferien'),
(819, 6, 'stały; mocny', 'fest'),
(820, 6, 'tłusty', 'fett'),
(821, 6, 'ogień', 'das Feuer'),
(822, 6, 'gaśnica', 'der Feuerlöscher'),
(823, 6, 'straż pożarna', 'die Feuerwehr'),
(824, 6, 'zapalniczka', 'das Feuerzeug'),
(825, 6, 'znaleźć', 'finden'),
(826, 6, 'palec', 'der Finger'),
(827, 6, 'płaski', 'flach'),
(828, 6, 'butelka', 'die Flasche'),
(829, 6, 'mięso', 'das Fleisch'),
(830, 6, 'mucha', 'die Fliege'),
(831, 6, 'lecieć, latać', 'fliegen'),
(832, 6, 'lotnisko', 'der Flughafen'),
(833, 6, 'samolot', 'das Flugzeug'),
(834, 6, 'rzeka', 'der Fluss'),
(835, 6, 'nastąpić, pójść za', 'folgen'),
(836, 6, 'kształt; forma', 'die Form'),
(837, 6, 'kontynuować', 'fortsetzen'),
(838, 6, 'pytać', 'fragen'),
(839, 6, 'pani, kobieta', 'die Frau'),
(840, 6, 'panna', 'das Fräulein'),
(841, 6, 'wolny', 'frei'),
(842, 6, 'piątek', 'der Freitag'),
(843, 6, 'obcy', 'fremd'),
(844, 6, 'przyjaciel', 'der Freund'),
(845, 6, 'przyjaciółka', 'die Freundin'),
(846, 6, 'radość', 'die Freude'),
(847, 6, 'świeży', 'frisch'),
(848, 6, 'wesoły', 'fröhlich'),
(849, 6, 'wcześnie; rano', 'früh'),
(850, 6, 'wiosna', 'der Frühling'),
(851, 6, 'śniadanie', 'das Frühstück'),
(852, 6, 'lis', 'der Fuchs'),
(853, 6, 'prawo jazdy', 'der Führerschein'),
(854, 6, 'napełnić', 'füllen'),
(855, 6, 'pięć', 'fünf'),
(856, 6, 'piętnaście', 'fünfzehn'),
(857, 6, 'pięćdziesiąt', 'fünfzig'),
(858, 6, 'dla', 'für'),
(859, 6, 'widelec', 'die Gabel'),
(860, 6, 'gęś', 'die Gans'),
(861, 7, 'całkiem; cały', 'ganz'),
(862, 7, 'garaż', 'die Garage'),
(863, 7, 'ogród', 'der Garten'),
(864, 7, 'gość', 'der Gast'),
(865, 7, 'dawać', 'geben'),
(866, 7, 'urodzony', 'geboren'),
(867, 7, 'urodziny', 'der Geburtstag'),
(868, 7, 'używać', 'gebrauchen'),
(869, 7, 'bezpieczeństwo', 'die Geborgenheit'),
(870, 7, 'cierpliwość', 'die Geduld'),
(871, 7, 'niebezpieczeństwo', 'die Gefahr'),
(872, 7, 'podobać się', 'gefallen'),
(873, 7, 'iść', 'gehen'),
(874, 7, 'należeć', 'gehören'),
(875, 7, 'żółty', 'gelb'),
(876, 7, 'pieniądze', 'das Geld'),
(877, 7, 'portfel', 'die Geldbörse'),
(878, 7, 'moneta', 'das Geldstück'),
(879, 7, 'wspólny', 'gemeinsam'),
(880, 7, 'warzywa', 'das Gemüse'),
(881, 7, 'dokładnie', 'genau'),
(882, 7, 'cieszyć się', 'genießen'),
(883, 7, 'wystarczająco', 'genug'),
(884, 7, 'bagaż', 'das Gepäck'),
(885, 7, 'prosty', 'gerade'),
(886, 7, 'urządzenie', 'das Gerät'),
(887, 7, 'chętnie', 'gern'),
(888, 7, 'sklep', 'das Geschäft'),
(889, 7, 'prezent', 'das Geschenk'),
(890, 7, 'historia', 'die Geschichte'),
(891, 7, 'twarz', 'das Gesicht'),
(892, 7, 'znowu', 'wieder'),
(893, 7, 'zdrowy', 'gesund'),
(894, 7, 'napój', 'das Getränk'),
(895, 7, 'waga', 'das Gewicht'),
(896, 7, 'wygrać', 'gewinnen'),
(897, 7, 'zwyczaj', 'die Gewohnheit'),
(898, 7, 'przyprawa', 'das Gewürz'),
(899, 7, 'giętki', 'biegsam'),
(900, 7, 'trucizna', 'das Gift'),
(901, 7, 'gitara', 'die Gitarre'),
(902, 7, 'szkło', 'das Glas'),
(903, 7, 'wierzyć', 'glauben'),
(904, 7, 'równy', 'gleich'),
(905, 7, 'szczęście', 'das Glück'),
(906, 7, 'szczęśliwy', 'glücklich'),
(907, 7, 'złoto', 'das Gold'),
(908, 7, 'Bóg', 'Gott'),
(909, 7, 'stopień', 'der Grad'),
(910, 7, 'trawa', 'das Gras'),
(911, 8, 'gratulować', 'gratulieren'),
(912, 8, 'szary', 'grau'),
(913, 8, 'granica', 'die Grenze'),
(914, 8, 'duży', 'groß'),
(915, 8, 'zielony', 'grün'),
(916, 8, 'podstawa; grunt', 'der Grund'),
(917, 8, 'grupa', 'die Gruppe'),
(918, 8, 'dobry', 'gut'),
(919, 8, 'ogórek', 'die Gurke'),
(920, 8, 'mieć', 'haben'),
(921, 8, 'port', 'der Hafen'),
(922, 8, 'kogut', 'der Hahn'),
(923, 8, 'połowa', 'halb'),
(924, 8, 'hallo; cześć', 'hallo'),
(925, 8, 'przystanek', 'die Haltestelle'),
(926, 8, 'trzymać', 'halten'),
(927, 8, 'ręka', 'die Hand'),
(928, 8, 'handel', 'der Handel'),
(929, 8, 'ręcznik', 'das Handtuch'),
(930, 8, 'wisieć', 'hängen'),
(931, 8, 'twardy', 'hart'),
(932, 8, 'nienawidzić', 'hassen'),
(933, 8, 'dom', 'das Haus'),
(934, 8, 'zadanie domowe', 'die Hausaufgabe'),
(935, 8, 'główny', 'Haupt'),
(936, 8, 'stolica', 'die Hauptstadt'),
(937, 8, 'skóra', 'die Haut'),
(938, 8, 'podnieść', 'heben'),
(939, 8, 'gorący', 'heiß'),
(940, 8, 'nazywać się', 'heißen'),
(941, 8, 'pomagać', 'helfen'),
(942, 8, 'jasny', 'hell'),
(943, 8, 'koszula', 'das Hemd'),
(944, 8, 'jesień', 'der Herbst'),
(945, 8, 'tutaj', 'hier'),
(946, 8, 'pomoc', 'die Hilfe'),
(947, 8, 'niebo', 'der Himmel'),
(948, 8, 'z tyłu', 'hinten'),
(949, 8, 'za', 'hinter'),
(950, 8, 'historia; dzieje', 'die Historie'),
(951, 8, 'hobby', 'das Hobby'),
(952, 8, 'wysoki', 'hoch'),
(953, 8, 'wesele', 'die Hochzeit'),
(954, 8, 'mieć nadzieję', 'hoffen'),
(955, 8, 'nadzieja', 'die Hoffnung'),
(956, 8, 'uprzejmy', 'höflich'),
(957, 8, 'wysokość', 'die Höhe'),
(958, 8, 'słuchać', 'hören'),
(959, 8, 'spodnie', 'die Hose'),
(960, 8, 'hotel', 'das Hotel'),
(961, 9, 'ładny', 'hübsch'),
(962, 9, 'kurczak', 'das Huhn'),
(963, 9, 'humor', 'der Humor'),
(964, 9, 'pies', 'der Hund'),
(965, 9, 'głód', 'der Hunger'),
(966, 9, 'huta', 'die Hütte'),
(967, 9, 'kapelusz', 'der Hut'),
(968, 9, 'ja', 'ich'),
(969, 9, 'idealny', 'ideal'),
(970, 9, 'pomysł', 'die Idee'),
(971, 9, 'zawsze', 'immer'),
(972, 9, 'w; do', 'in'),
(973, 9, 'inżynier', 'der Ingenieur'),
(974, 9, 'wyspa', 'die Insel'),
(975, 9, 'instrument', 'das Instrument'),
(976, 9, 'inteligentny', 'intelligent'),
(977, 9, 'interesować', 'interessieren'),
(978, 9, 'międzynarodowy', 'international'),
(979, 9, 'Internet', 'das Internet'),
(980, 9, 'wywiad', 'das Interview'),
(981, 9, 'tak', 'ja'),
(982, 9, 'kurtka', 'die Jacke'),
(983, 9, 'rok', 'das Jahr'),
(984, 9, 'styczeń', 'der Januar'),
(985, 9, 'pogoda', 'das Wetter'),
(986, 9, 'każdy', 'jeder'),
(987, 9, 'ktoś', 'jemand'),
(988, 9, 'teraz', 'jetzt'),
(989, 9, 'dziennikarz', 'der Journalist'),
(990, 9, 'lipiec', 'der Juli'),
(991, 9, 'młody', 'jung'),
(992, 9, 'chłopiec', 'der Junge'),
(993, 9, 'czerwiec', 'der Juni'),
(994, 9, 'kawa', 'der Kaffee'),
(995, 9, 'kalendarz', 'der Kalender'),
(996, 9, 'zimny', 'kalt'),
(997, 9, 'kamera', 'die Kamera'),
(998, 9, 'kanał', 'der Kanal'),
(999, 9, 'kanapa', 'das Sofa'),
(1000, 9, 'kapitan', 'der Kapitän'),
(1001, 9, 'karta; mapa; bilet', 'die Karte'),
(1002, 9, 'kartofel; ziemniak', 'die Kartoffel'),
(1003, 9, 'kasjer', 'der Kassierer'),
(1004, 9, 'kot', 'die Katze'),
(1005, 9, 'kupować', 'kaufen'),
(1006, 9, 'żaden', 'kein'),
(1007, 9, 'piwnica', 'der Keller'),
(1008, 9, 'znać', 'kennen'),
(1009, 9, 'łańcuszek', 'die Kette'),
(1010, 9, 'dziecko', 'das Kind'),
(1011, 10, 'ledwie, prawie', 'kaum'),
(1017, 10, 'kino', 'das Kino'),
(1018, 10, 'kościół', 'die Kirche'),
(1019, 10, 'wisienka', 'die Kirsche'),
(1020, 10, 'poduszka', 'das Kissen'),
(1021, 10, 'klasa', 'die Klasse'),
(1022, 10, 'sukienka', 'das Kleid'),
(1023, 10, 'ubranie', 'die Kleidung'),
(1024, 10, 'mały', 'klein'),
(1025, 10, 'klient', 'der Klient'),
(1026, 10, 'klapa; pokrywa', 'die Klappe'),
(1027, 10, 'inteligentny', 'klug'),
(1028, 10, 'kolano', 'das Knie'),
(1029, 10, 'kucharz', 'der Koch'),
(1030, 10, 'gotować', 'kochen'),
(1031, 10, 'walizka', 'der Koffer'),
(1033, 10, 'kolega', 'der Kollege'),
(1035, 10, 'koncert', 'das Konzert'),
(1036, 10, 'głowa', 'der Kopf'),
(1037, 10, 'kosz', 'der Korb'),
(1038, 10, 'ciało', 'der Körper'),
(1039, 10, 'kosztować', 'kosten'),
(1040, 10, 'chory', 'krank'),
(1041, 10, 'szpital', 'das Krankenhaus'),
(1042, 10, 'krawat', 'die Krawatte'),
(1043, 10, 'kreda', 'die Kreide'),
(1044, 10, 'krąg; koło', 'der Kreis'),
(1045, 10, 'krzyż', 'das Kreuz'),
(1046, 10, 'wojna', 'der Krieg'),
(1047, 10, 'kuchnia', 'die Küche'),
(1048, 10, 'ciasto', 'der Kuchen'),
(1049, 10, 'kula', 'die Kugel'),
(1050, 10, 'krowa', 'die Kuh'),
(1051, 10, 'długopis', 'der Kugelschreiber'),
(1052, 10, 'kultura', 'die Kultur'),
(1053, 10, 'klient', 'der Kunde'),
(1054, 10, 'sztuczny', 'künstlich'),
(1055, 10, 'krótki', 'kurz'),
(1056, 10, 'kurs', 'der Kurs'),
(1057, 10, 'pocałunek', 'der Kuss'),
(1058, 10, 'śmiech', 'das Lachen'),
(1059, 10, 'ładować', 'laden'),
(1060, 10, 'kraj', 'das Land'),
(1061, 11, 'lądowanie', 'die Landung'),
(1062, 11, 'długi', 'lang'),
(1063, 11, 'powolny', 'langsam'),
(1064, 11, 'nudny', 'langweilig'),
(1065, 11, 'hałas', 'der Lärm'),
(1066, 11, 'zostawiać; pozwalać', 'lassen'),
(1067, 11, 'ciężarówka', 'der Lastkraftwagen (LKW)'),
(1068, 11, 'biegać; iść', 'laufen'),
(1069, 11, 'głośny', 'laut'),
(1070, 11, 'żyć', 'leben'),
(1071, 11, 'życie', 'das Leben'),
(1072, 11, 'produkty spożywcze', 'die Lebensmittel'),
(1073, 11, 'pusty', 'leer'),
(1074, 11, 'uczyć się', 'lernen'),
(1075, 11, 'czytać', 'lesen'),
(1076, 11, 'ostatni', 'letzt'),
(1077, 11, 'ludzie', 'die Leute'),
(1078, 11, 'światło', 'das Licht'),
(1079, 11, 'kochać', 'lieben'),
(1080, 11, 'miłość', 'die Liebe'),
(1081, 11, 'ulubiony', 'Lieblings-'),
(1082, 11, 'leżeć', 'liegen'),
(1083, 11, 'winda', 'der Lift'),
(1084, 11, 'limonada', 'die Limonade'),
(1085, 11, 'lewy', 'links'),
(1086, 11, 'lipa', 'die Linde'),
(1087, 11, 'lista', 'die Liste'),
(1088, 11, 'łyżka', 'der Löffel'),
(1089, 11, 'płaca', 'der Lohn'),
(1090, 11, 'lokomotywa', 'die Lokomotive'),
(1091, 11, 'rozwiązanie', 'die Lösung'),
(1092, 11, 'powietrze', 'die Luft'),
(1093, 11, 'kłamstwo', 'die Lüge'),
(1094, 11, 'płuco', 'die Lunge'),
(1095, 11, 'wesoły', 'lustig'),
(1096, 11, 'robić', 'machen'),
(1097, 11, 'dziewczyna', 'das Mädchen'),
(1098, 11, 'żołądek', 'der Magen'),
(1099, 11, 'maj', 'der Mai'),
(1100, 11, 'malować', 'malen'),
(1101, 11, 'mąż', 'der Mann'),
(1102, 11, 'płaszcz', 'der Mantel'),
(1103, 11, 'marzec', 'der März'),
(1104, 11, 'maszyna', 'die Maschine'),
(1105, 11, 'materiał', 'das Material'),
(1106, 11, 'matematyka', 'die Mathematik'),
(1107, 11, 'mysz', 'die Maus'),
(1108, 11, 'mechanik', 'der Mechaniker'),
(1109, 11, 'lekarstwo', 'das Medikament'),
(1110, 11, 'czynsz', 'die Miete'),
(1111, 12, 'morze', 'das Meer'),
(1112, 12, 'mąka', 'das Mehl'),
(1113, 12, 'więcej', 'mehr'),
(1114, 12, 'mój', 'mein'),
(1115, 12, 'zdanie', 'die Meinung'),
(1116, 12, 'większość', 'die Mehrheit'),
(1117, 12, 'melodia', 'die Melodie'),
(1118, 12, 'człowiek', 'der Mensch'),
(1119, 12, 'nóż', 'das Messer'),
(1120, 12, 'metal', 'das Metall'),
(1121, 12, 'metoda', 'die Methode'),
(1122, 12, 'metro', 'die U-Bahn'),
(1123, 12, 'mikrofon', 'das Mikrofon'),
(1124, 12, 'mleko', 'die Milch'),
(1125, 12, 'milion', 'die Million'),
(1126, 12, 'minuta', 'die Minute'),
(1127, 12, 'mieszać', 'mischen'),
(1128, 12, 'z', 'mit'),
(1129, 12, 'pracownik', 'der Mitarbeiter'),
(1130, 12, 'przynosić ze sobą', 'mitbringen'),
(1131, 12, 'obiad', 'das Mittagessen'),
(1132, 12, 'środek', 'die Mitte'),
(1133, 12, 'środa', 'der Mittwoch'),
(1134, 12, 'mebel', 'das Möbel'),
(1135, 12, 'moda', 'die Mode'),
(1136, 12, 'nowoczesny', 'modern'),
(1137, 12, 'móc; lubić', 'mögen'),
(1138, 12, 'możliwy', 'möglich'),
(1139, 12, 'marchewka', 'die Möhre'),
(1140, 12, 'poniedziałek', 'der Montag'),
(1141, 12, 'księżyc', 'der Mond'),
(1142, 12, 'rano; jutro', 'morgen'),
(1143, 12, 'motocykl', 'das Motorrad'),
(1144, 12, 'zmęczony', 'müde'),
(1145, 12, 'usta', 'der Mund'),
(1146, 12, 'musieć', 'müssen'),
(1147, 12, 'matka', 'die Mutter'),
(1148, 12, 'po', 'nach'),
(1149, 12, 'sąsiad', 'der Nachbar'),
(1150, 12, 'noc', 'die Nacht'),
(1151, 12, 'blisko', 'nah'),
(1152, 12, 'namiastka; następca', 'der Nachfolger'),
(1153, 12, 'wiadomość', 'die Nachricht'),
(1154, 12, 'nazwisko', 'der Nachname'),
(1155, 12, 'namiot', 'das Zelt'),
(1156, 12, 'nos', 'die Nase'),
(1157, 12, 'mokry', 'nass'),
(1158, 12, 'natura', 'die Natur'),
(1159, 12, 'obok', 'neben'),
(1160, 12, 'Wielkanoc', 'Ostern'),
(1161, 13, 'nagi', 'nackt'),
(1162, 13, 'igła', 'die Nadel'),
(1163, 13, 'paznokieć', 'der Nagel'),
(1164, 13, 'pobliże', 'die Nähe'),
(1165, 13, 'brać', 'nehmen'),
(1166, 13, 'nazywać', 'nennen'),
(1167, 13, 'nerw', 'der Nerv'),
(1168, 13, 'miły; sympatyczny', 'nett'),
(1169, 13, 'siatka', 'das Netz'),
(1170, 13, 'nowy', 'neu'),
(1171, 13, 'dziewięć', 'neun'),
(1172, 13, 'dziewiętnaście', 'neunzehn'),
(1173, 13, 'dziewięćdziesiąt', 'neunzig'),
(1174, 13, 'nie', 'nicht'),
(1175, 13, 'nic', 'nichts'),
(1176, 13, 'nigdy', 'nie'),
(1177, 13, 'niski', 'niedrig'),
(1178, 13, 'nikt', 'niemand'),
(1179, 13, 'jeszcze nie', 'noch nicht'),
(1180, 13, 'północ', 'der Norden'),
(1181, 13, 'notatka', 'die Notiz'),
(1182, 13, 'listopad', 'der November'),
(1183, 13, 'numer', 'die Nummer'),
(1184, 13, 'tylko', 'nur'),
(1185, 13, 'orzech', 'die Nuss'),
(1186, 13, 'użyteczny', 'nützlich'),
(1187, 13, 'nad', 'ob'),
(1188, 13, 'owoc', 'das Obst'),
(1189, 13, 'październik', 'der Oktober'),
(1190, 13, 'olej', 'das Öl'),
(1191, 13, 'wujek', 'der Onkel'),
(1192, 13, 'pomarańcza', 'die Orange'),
(1193, 13, 'porządek', 'die Ordnung'),
(1194, 13, 'miejsce', 'der Ort'),
(1195, 13, 'Wschód', 'der Osten'),
(1196, 13, 'para', 'das Paar'),
(1197, 13, 'paczka', 'das Paket'),
(1198, 13, 'papier', 'das Papier'),
(1199, 13, 'papryka', 'der Paprika'),
(1200, 13, 'parking', 'der Parkplatz'),
(1201, 13, 'partia', 'die Partei'),
(1202, 13, 'pasować', 'passen'),
(1203, 13, 'paszport', 'der Pass'),
(1204, 13, 'pauza', 'die Pause'),
(1205, 13, 'pech', 'das Pech'),
(1206, 13, 'pensja', 'die Pension'),
(1207, 13, 'osoba', 'die Person'),
(1208, 13, 'patelnia', 'die Pfanne'),
(1209, 13, 'pieprz', 'der Pfeffer'),
(1210, 13, 'policjant', 'der Polizist'),
(1211, 14, 'poczta', 'die Post'),
(1212, 14, 'pocztówka', 'die Postkarte'),
(1213, 14, 'praktyka', 'die Praktik'),
(1215, 14, 'cena', 'der Preis'),
(1216, 14, 'prywatny', 'privat'),
(1217, 14, 'problem', 'das Problem'),
(1218, 14, 'produkt', 'das Produkt'),
(1219, 14, 'program', 'das Programm'),
(1220, 14, 'projekt', 'das Projekt'),
(1221, 14, 'procent', 'das Prozent'),
(1222, 14, 'egzamin', 'die Prüfung'),
(1223, 14, 'punkt', 'der Punkt'),
(1224, 14, 'pudrować', 'pudern'),
(1225, 14, 'lalka', 'die Puppe'),
(1226, 14, 'jakość', 'die Qualität'),
(1227, 14, 'kwadrat', 'das Quadrat'),
(1228, 14, 'rachunek', 'die Rechnung'),
(1229, 14, 'radyjko', 'das Radio'),
(1230, 14, 'ratusz', 'das Rathaus'),
(1231, 14, 'zagadka', 'das Rätsel'),
(1232, 14, 'palić', 'rauchen'),
(1233, 14, 'pokój', 'der Raum'),
(1234, 14, 'reagować', 'reagieren'),
(1235, 14, 'recepta', 'das Rezept'),
(1236, 14, 'prawo', 'das Recht'),
(1237, 14, 'prawy', 'recht'),
(1238, 14, 'rozmawiać', 'reden'),
(1239, 14, 'reforma', 'die Reform'),
(1240, 14, 'reguła', 'die Regel'),
(1241, 14, 'padać (deszcz)', 'regnen'),
(1242, 14, 'deszcz', 'der Regen'),
(1243, 14, 'bogaty', 'reich'),
(1244, 14, 'opona', 'der Reifen'),
(1245, 14, 'ryż', 'der Reis'),
(1246, 14, 'podróżować', 'reisen'),
(1247, 14, 'podróż', 'die Reise'),
(1248, 14, 'sprzątać', 'reinigen'),
(1249, 14, 'reklamować', 'reklamieren'),
(1250, 14, 'reklama', 'die Werbung'),
(1251, 14, 'religia', 'die Religion'),
(1252, 14, 'naprawiać', 'reparieren'),
(1253, 14, 'rezerwować', 'reservieren'),
(1254, 14, 'reszta', 'der Rest'),
(1255, 14, 'restauracja', 'das Restaurant'),
(1256, 14, 'ratować', 'retten'),
(1258, 14, 'sędzia', 'der Richter'),
(1259, 14, 'prawidłowy', 'richtig'),
(1260, 14, 'kierunek', 'die Richtung'),
(1261, 15, 'pachnieć', 'riechen'),
(1262, 15, 'pierścień', 'der Ring'),
(1263, 15, 'ryzyko', 'das Risiko'),
(1264, 15, 'spódnica', 'der Rock'),
(1265, 15, 'surowy', 'roh'),
(1266, 15, 'rola', 'die Rolle'),
(1267, 15, 'róża', 'die Rose'),
(1268, 15, 'czerwony', 'rot'),
(1269, 15, 'plecak', 'der Rucksack'),
(1270, 15, 'plecy', 'der Rücken'),
(1271, 15, 'spokój', 'die Ruhe'),
(1272, 15, 'spokojny', 'ruhig'),
(1273, 15, 'wołać', 'rufen'),
(1274, 15, 'runda', 'die Runde'),
(1275, 15, 'okrągły', 'rund'),
(1276, 15, 'rzeczywistość', 'die Realität'),
(1277, 15, 'sobota', 'der Samstag'),
(1278, 15, 'sok', 'der Saft'),
(1279, 15, 'powiedzieć', 'sagen'),
(1280, 15, 'sałatka', 'der Salat'),
(1281, 15, 'sól', 'das Salz'),
(1282, 15, 'zbierać', 'sammeln'),
(1283, 15, 'piasek', 'der Sand'),
(1284, 15, 'kanapka', 'das Sandwich'),
(1285, 15, 'satelita', 'der Satellit'),
(1286, 15, 'czysty', 'sauber'),
(1287, 15, 'kwaśny', 'sauer'),
(1288, 15, 'scena', 'die Szene'),
(1289, 15, 'szachy', 'das Schach'),
(1290, 15, 'szkoda', 'der Schaden'),
(1291, 15, 'szkodzić', 'schaden'),
(1292, 15, 'owca', 'das Schaf'),
(1293, 15, 'tworzyć', 'schaffen'),
(1294, 15, 'szafa', 'der Schrank'),
(1295, 15, 'szalik', 'der Schal'),
(1296, 15, 'cień', 'der Schatten'),
(1297, 15, 'szacować', 'schätzen'),
(1298, 15, 'patrzeć', 'schauen'),
(1299, 15, 'płyta (gramofonowa)', 'die Schallplatte'),
(1300, 15, 'widzieć', 'sehen'),
(1301, 15, 'szukać', 'suchen'),
(1302, 15, 'wysyłać', 'schicken'),
(1303, 15, 'strzelać', 'schießen'),
(1304, 15, 'statek', 'das Schiff'),
(1306, 15, 'szynka', 'der Schinken'),
(1307, 15, 'spać', 'schlafen'),
(1308, 15, 'bić', 'schlagen'),
(1309, 15, 'zły', 'schlecht'),
(1310, 15, 'ostry', 'scharf'),
(1311, 16, 'świecić; wydawać się', 'scheinen'),
(1313, 16, 'żartować', 'scherzen'),
(1314, 16, 'żart', 'der Scherz'),
(1316, 16, 'pchać', 'schieben'),
(1319, 16, 'szylkret', 'die Schildkröte'),
(1324, 16, 'zamykać', 'schließen'),
(1326, 16, 'zamek (w drzwiach)', 'das Schloss'),
(1327, 16, 'łyk', 'der Schluck'),
(1328, 16, 'klucz', 'der Schlüssel'),
(1329, 16, 'smakować', 'schmecken'),
(1330, 16, 'ból', 'der Schmerz'),
(1331, 16, 'smarować', 'schmieren'),
(1332, 16, 'brudny', 'schmutzig'),
(1333, 16, 'śnieg', 'der Schnee'),
(1334, 16, 'szybki', 'schnell'),
(1335, 16, 'krawiec', 'der Schneider'),
(1336, 16, 'ciąć', 'schneiden'),
(1337, 16, 'katar', 'der Schnupfen'),
(1338, 16, 'czekolada', 'die Schokolade'),
(1339, 16, 'już', 'schon'),
(1342, 16, 'strach', 'der Schrecken'),
(1343, 16, 'pisać', 'schreiben'),
(1344, 16, 'krzyczeć', 'schreien'),
(1345, 16, 'krok', 'der Schritt'),
(1346, 16, 'szuflada', 'die Schublade'),
(1347, 16, 'but', 'der Schuh'),
(1348, 16, 'szkoła', 'die Schule'),
(1349, 16, 'uczeń', 'der Schüler'),
(1350, 16, 'ramię', 'die Schulter'),
(1351, 16, 'słaby', 'schwach'),
(1352, 16, 'jaskółka', 'die Schwalbe'),
(1353, 16, 'czarny', 'schwarz'),
(1354, 16, 'milczeć', 'schweigen'),
(1355, 16, 'świnia', 'das Schwein'),
(1356, 16, 'ciężki; trudny', 'schwer'),
(1357, 16, 'siostra', 'die Schwester'),
(1358, 16, 'pływać', 'schwimmen'),
(1360, 16, 'sześć', 'sechs'),
(1361, 17, 'szesnaście', 'sechzehn'),
(1362, 17, 'sześćdziesiąt', 'sechzig'),
(1364, 17, 'bardzo', 'sehr'),
(1365, 17, 'być', 'sein'),
(1367, 17, 'strona', 'die Seite'),
(1368, 17, 'sekunda', 'die Sekunde'),
(1369, 17, 'seler', 'der Sellerie'),
(1370, 17, 'rzadko', 'selten'),
(1371, 17, 'wysyłać', 'senden'),
(1372, 17, 'musztarda', 'der Senf'),
(1373, 17, 'wrzesień', 'der September'),
(1374, 17, 'serwis', 'das Service'),
(1375, 17, 'siadać', 'setzen'),
(1376, 17, 'siedzieć', 'sitzen'),
(1377, 17, 'bezpieczeństwo', 'die Sicherheit'),
(1378, 17, 'bezpieczny', 'sicher'),
(1379, 17, 'zwycięstwo', 'der Sieg'),
(1380, 17, 'siedem', 'sieben'),
(1381, 17, 'siedemnaście', 'siebzehn'),
(1382, 17, 'siedemdziesiąt', 'siebzig'),
(1383, 17, 'śpiewać', 'singen'),
(1384, 17, 'sens', 'der Sinn'),
(1385, 17, 'syrop', 'der Sirup'),
(1386, 17, 'sytuacja', 'die Situation'),
(1387, 17, 'skala', 'die Skala'),
(1388, 17, 'skarb', 'der Schatz'),
(1390, 17, 'syn', 'der Sohn'),
(1391, 17, 'solista', 'der Solist'),
(1392, 17, 'lato', 'der Sommer'),
(1393, 17, 'słońce', 'die Sonne'),
(1394, 17, 'niedziela', 'der Sonntag'),
(1395, 17, 'troska', 'die Sorge'),
(1396, 17, 'gatunek', 'die Sorte'),
(1397, 17, 'sos', 'die Soße'),
(1398, 17, 'pamiątka (rzecz)', 'das Souvenir'),
(1399, 17, 'później', 'später'),
(1400, 17, 'spacerować', 'spazieren'),
(1401, 17, 'spacer', 'der Spaziergang'),
(1402, 17, 'lustro', 'der Spiegel'),
(1403, 17, 'grać', 'spielen'),
(1404, 17, 'zabawka', 'das Spielzeug'),
(1405, 17, 'szpinak', 'der Spinat'),
(1406, 17, 'pająk', 'die Spinne'),
(1407, 17, 'język', 'die Sprache'),
(1408, 17, 'mówić', 'sprechen'),
(1409, 17, 'skakać', 'springen'),
(1410, 17, 'późno', 'spät'),
(1411, 18, 'miasto', 'die Stadt'),
(1412, 18, 'stal', 'der Stahl'),
(1413, 18, 'stacja; przystanek', 'die Station'),
(1414, 18, 'stać', 'stehen'),
(1415, 18, 'kłaść', 'stellen'),
(1416, 18, 'gwiazda', 'der Stern'),
(1417, 18, 'podatek', 'die Steuer'),
(1418, 18, 'głos', 'die Stimme'),
(1419, 18, 'czoło', 'die Stirn'),
(1421, 18, 'stół', 'der Tisch'),
(1422, 18, 'stopień', 'die Stufe'),
(1423, 18, 'krzesło', 'der Stuhl'),
(1424, 18, 'godzina', 'die Stunde'),
(1426, 18, 'południe', 'der Süden'),
(1427, 18, 'zupa', 'die Suppe'),
(1428, 18, 'słodki', 'süß'),
(1429, 18, 'symbol', 'das Symbol'),
(1430, 18, 'sympatyczny', 'sympathisch'),
(1431, 18, 'system', 'das System'),
(1432, 18, 'tablica', 'die Tafel'),
(1433, 18, 'dzień', 'der Tag'),
(1434, 18, 'dziennie', 'täglich'),
(1435, 18, 'taniec', 'der Tanz'),
(1436, 18, 'tańczyć', 'tanzen'),
(1437, 18, 'torba', 'die Tasche'),
(1439, 18, 'tata', 'der Vati'),
(1440, 18, 'filiżanka', 'die Tasse'),
(1441, 18, 'taxi', 'das Taxi'),
(1442, 18, 'herbata', 'der Tee'),
(1443, 18, 'część', 'der Teil'),
(1444, 18, 'telefon', 'das Telefon'),
(1445, 18, 'telefonować', 'telefonieren'),
(1446, 18, 'talerz', 'der Teller'),
(1447, 18, 'temperatura', 'die Temperatur'),
(1448, 18, 'dywan', 'der Teppich'),
(1449, 18, 'termin', 'der Termin'),
(1450, 18, 'taras', 'die Terrasse'),
(1451, 18, 'test', 'der Test'),
(1452, 18, 'drogi (cena)', 'teuer'),
(1453, 18, 'teatr', 'das Theater'),
(1454, 18, 'temat', 'das Thema'),
(1455, 18, 'termometr', 'das Thermometer'),
(1456, 18, 'głęboki', 'tief'),
(1457, 18, 'zwierzę', 'das Tier'),
(1458, 18, 'tusz', 'die Tusche'),
(1459, 18, 'tytuł', 'der Titel'),
(1460, 18, 'toaleta', 'die Toilette'),
(1461, 19, 'tolerancja', 'die Toleranz'),
(1462, 19, 'pomidor', 'die Tomate'),
(1463, 19, 'martwy', 'tot'),
(1464, 19, 'tradycja', 'die Tradition'),
(1465, 19, 'nosić', 'tragen'),
(1466, 19, 'trenować', 'trainieren'),
(1467, 19, 'trening', 'das Training'),
(1468, 19, 'transport', 'der Transport'),
(1469, 19, 'marzyć', 'träumen'),
(1470, 19, 'marzenie; sen', 'der Traum'),
(1471, 19, 'smutny', 'traurig'),
(1472, 19, 'spotykać', 'treffen'),
(1473, 19, 'schody', 'die Treppe'),
(1474, 19, 'pić', 'trinken'),
(1475, 19, 'suchy', 'trocken'),
(1476, 19, 'mimo to', 'trotzdem'),
(1477, 19, 'robić', 'tun'),
(1478, 19, 'drzwi', 'die Tür'),
(1479, 19, 'typ', 'der Typ'),
(1480, 19, 'typowy', 'typisch'),
(1481, 19, 'ćwiczyć', 'üben'),
(1482, 19, 'ćwiczenie', 'die Übung'),
(1483, 19, 'nad', 'über'),
(1484, 19, 'jutro', 'übermorgen'),
(1485, 19, 'wszędzie', 'überall'),
(1486, 19, 'nocować', 'übernachten'),
(1487, 19, 'zegar; godzina', 'die Uhr'),
(1488, 19, 'wokół', 'um'),
(1489, 19, 'przeprowadzać się', 'umziehen'),
(1490, 19, 'niebezpieczny', 'unsicher'),
(1491, 19, 'pod', 'unter'),
(1492, 19, 'podpis', 'die Unterschrift'),
(1493, 19, 'urlop', 'der Urlaub'),
(1494, 19, 'waza; wazon', 'die Vase'),
(1495, 19, 'ojciec', 'der Vater'),
(1497, 19, 'zakaz', 'das Verbot'),
(1498, 19, 'zarabiać', 'verdienen'),
(1499, 19, 'zapominać', 'vergessen'),
(1500, 19, 'porównywać', 'vergleichen'),
(1501, 19, 'sprzedawać', 'verkaufen'),
(1502, 19, 'sprzedawca', 'der Verkäufer'),
(1503, 19, 'kochać się', 'verlieben'),
(1504, 19, 'zgubić; przegrać', 'verlieren'),
(1505, 19, 'rozumieć', 'verstehen'),
(1506, 19, 'próbować', 'versuchen'),
(1507, 19, 'ptak', 'der Vogel'),
(1508, 19, 'pełny', 'voll'),
(1509, 19, 'od', 'von'),
(1510, 19, 'płakać', 'weinen'),
(1511, 20, 'jak', 'wie'),
(1513, 20, 'powtarzać', 'wiederholen'),
(1514, 20, 'łąka', 'die Wiese'),
(1515, 20, 'ile', 'wie viel'),
(1516, 20, 'wiatr', 'der Wind'),
(1517, 20, 'wiedzieć', 'wissen'),
(1518, 20, 'tydzień', 'die Woche'),
(1519, 20, 'weekend', 'das Wochenende'),
(1520, 20, 'mieszkać', 'wohnen'),
(1521, 20, 'mieszkanie', 'die Wohnung'),
(1522, 20, 'chcieć', 'wollen'),
(1523, 20, 'słowo', 'das Wort'),
(1524, 20, 'słownik', 'das Wörterbuch'),
(1525, 20, 'rana', 'die Wunde'),
(1526, 20, 'życzyć', 'wünschen'),
(1527, 20, 'życzenie', 'der Wunsch'),
(1528, 20, 'kiełbasa', 'die Wurst'),
(1529, 20, 'rzucać', 'werfen'),
(1530, 20, 'wartość', 'der Wert'),
(1531, 20, 'ważny', 'wichtig'),
(1532, 20, 'las', 'der Wald'),
(1533, 20, 'ściana', 'die Wand'),
(1534, 20, 'ciepły', 'warm'),
(1535, 20, 'czekać', 'warten'),
(1536, 20, 'dlaczego', 'warum'),
(1537, 20, 'co', 'was'),
(1538, 20, 'myć', 'waschen'),
(1539, 20, 'woda', 'das Wasser'),
(1540, 20, 'droga', 'der Weg'),
(1541, 20, 'daleko', 'weit'),
(1542, 20, 'biały', 'weiß'),
(1543, 20, 'świat', 'die Welt'),
(1544, 20, 'kto', 'wer'),
(1545, 20, 'stawać się', 'werden'),
(1549, 20, 'gdzie', 'wo'),
(1550, 20, 'miejsce zamieszkania', 'der Wohnort'),
(1551, 20, 'cudowny', 'wunderbar'),
(1552, 20, 'cukier', 'der Zucker'),
(1553, 20, 'przypadkowo', 'zufällig'),
(1554, 20, 'zadowolony', 'zufrieden'),
(1555, 20, 'pociąg', 'der Zug'),
(1556, 20, 'przyszłość', 'die Zukunft'),
(1557, 20, 'język (anatomicznie)', 'die Zunge'),
(1558, 20, 'wracać', 'zurückkommen'),
(1559, 20, 'razem', 'zusammen'),
(1560, 20, 'zgadzać się', 'zustimmen'),
(1561, 20, 'dwadzieścia', 'zwanzig'),
(1562, 20, 'dwa', 'zwei'),
(1563, 20, 'śliwka', 'die Zwetschge'),
(1564, 20, 'cebula', 'die Zwiebel'),
(1565, 20, 'pomiędzy', 'zwischen'),
(1566, 20, 'dwanaście', 'zwölf'),
(1767, 21, 'ponieważ', 'weil'),
(1768, 21, 'chociaż', 'obwohl'),
(1769, 21, 'jeśli; kiedy', 'wenn'),
(1770, 21, 'kiedy (przeszłość)', 'als'),
(1771, 21, 'dopóki', 'bis'),
(1772, 21, 'odkąd', 'seitdem'),
(1773, 21, 'żeby; aby', 'damit'),
(1774, 21, 'w przypadku gdy', 'falls'),
(1775, 21, 'podczas gdy', 'während'),
(1776, 21, 'zaimek bezosobowy', 'man'),
(1777, 21, 'niektórzy', 'manche'),
(1778, 21, 'prawdopodobnie', 'wahrscheinlich'),
(1779, 21, 'szczególnie', 'besonders'),
(1780, 21, 'nagle', 'plötzlich'),
(1781, 21, 'przynajmniej', 'wenigstens'),
(1782, 21, 'nawet', 'sogar'),
(1783, 21, 'wcześniej', 'früher'),
(1784, 21, 'natychmiast', 'sofort'),
(1785, 21, 'inaczej', 'anders'),
(1786, 21, 'nigdzie', 'nirgends'),
(1787, 21, 'wewnątrz', 'innen'),
(1788, 21, 'na zewnątrz', 'außen'),
(1789, 21, 'raczej', 'lieber'),
(1790, 21, 'najchętniej', 'am liebsten'),
(1791, 21, 'naprawdę', 'wirklich'),
(1792, 21, 'częściowo', 'teilweise'),
(1793, 21, 'inaczej; w przeciwnym razie', 'sonst'),
(1794, 21, 'dlatego', 'deshalb'),
(1795, 21, 'mimo to', 'dennoch'),
(1796, 21, 'jednak', 'jedoch'),
(1797, 21, 'obecnie', 'momentan'),
(1798, 21, 'rzeczywiście', 'tatsächlich'),
(1799, 21, 'skoro; ponieważ', 'da'),
(1800, 21, 'zatem', 'also'),
(1801, 21, 'wprawdzie', 'zwar'),
(1802, 21, 'poza tym', 'außerdem'),
(1803, 21, 'stąd', 'daher'),
(1804, 21, 'najpierw', 'zuerst'),
(1805, 21, 'następnie', 'danach'),
(1806, 21, 'w końcu', 'schließlich'),
(1807, 21, 'również', 'ebenfalls'),
(1808, 21, 'często', 'häufig'),
(1809, 21, 'rzeczywisty', 'real'),
(1810, 21, 'ogólnie', 'allgemein'),
(1811, 21, 'absolutnie', 'absolut'),
(1812, 21, 'całkiem', 'völlig'),
(1813, 21, 'całkowicie', 'komplett'),
(1814, 21, 'prawie', 'beinahe'),
(1815, 21, 'stale', 'ständig'),
(1816, 21, 'zamiast', 'statt');

-- --------------------------------------------------------

--
-- Table structure for table `public_word_lists`
--

CREATE TABLE `public_word_lists` (
  `id` int(11) NOT NULL,
  `list_name` varchar(100) NOT NULL,
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en',
  `level` enum('A1','A2','B1','B2','C1','C2','mixed') DEFAULT 'mixed',
  `word_type` enum('noun','verb','adjective','other','mixed') DEFAULT 'mixed',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `public_word_lists`
--

INSERT INTO `public_word_lists` (`id`, `list_name`, `lang_from`, `lang_to`, `level`, `word_type`, `created_at`) VALUES
(1, 'niemiecki 1-50/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:19:09'),
(2, 'niemiecki 51-100/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:19:09'),
(3, 'niemiecki 101-150/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:19:09'),
(4, 'niemiecki 151-200/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:19:50'),
(5, 'niemiecki 201-250/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:19:50'),
(6, 'niemiecki 251-300/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:19:50'),
(7, 'niemiecki 301-350/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:21:02'),
(8, 'niemiecki 351-400/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:21:02'),
(9, 'niemiecki 401-450/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:21:02'),
(10, 'niemiecki 451-500/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:22:38'),
(11, 'niemiecki 501-550/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:22:38'),
(12, 'niemiecki 551-600/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:22:38'),
(13, 'niemiecki 601-650/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:23:35'),
(14, 'niemiecki 651-700/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:23:35'),
(15, 'niemiecki 701-750/1000 (Zgodnie z PDF)', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:23:35'),
(16, 'niemiecki 751-800/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:24:13'),
(17, 'niemiecki 801-850/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:24:13'),
(18, 'niemiecki 851-900/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:24:13'),
(19, 'niemiecki 901-950/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:25:01'),
(20, 'niemiecki 951-1000/1000', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:25:01'),
(21, 'uzupełnienie', 'pl', 'de', 'A1', 'mixed', '2026-04-23 22:49:40');

-- --------------------------------------------------------

--
-- Table structure for table `test_history`
--

CREATE TABLE `test_history` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `test_type` enum('builtin','custom') NOT NULL,
  `test_reference_id` int(11) NOT NULL,
  `test_name` varchar(255) NOT NULL,
  `last_played` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `test_history`
--

INSERT INTO `test_history` (`id`, `user_id`, `test_type`, `test_reference_id`, `test_name`, `last_played`, `lang_from`, `lang_to`) VALUES
(1, 3, 'builtin', 0, 'english test 1', '2026-03-03 07:47:09', 'pl', 'en'),
(2, 3, 'builtin', 2, 'english test 2134', '2026-02-11 21:18:24', 'pl', 'en'),
(3, 3, 'custom', 5, 'efn67', '2026-02-11 21:19:58', 'pl', 'en'),
(4, 3, 'custom', 8, 'epstein fuck niggers', '2026-02-12 19:30:44', 'pl', 'en'),
(5, 3, 'custom', 9, '676767', '2026-02-12 19:29:29', 'pl', 'en'),
(6, 3, 'custom', 1, 'nigers', '2026-02-12 19:30:13', 'pl', 'en'),
(9, 3, 'builtin', 1, 'english test 2', '2026-03-02 22:00:31', 'pl', 'en'),
(12, 3, 'custom', 10, 'skibidi', '2026-02-14 20:06:51', 'pl', 'en'),
(14, 3, 'custom', 13, 'niger', '2026-02-19 09:32:57', 'pl', 'en'),
(15, 3, 'custom', 14, 'niger_efn', '2026-03-02 21:59:11', 'pl', 'de'),
(20, 3, 'custom', 16, '123', '2026-03-03 08:08:34', 'pl', 'en'),
(23, 4, 'builtin', 0, 'english test 1', '2026-03-20 14:16:56', 'pl', 'en'),
(28, 4, 'custom', 17, '123', '2026-03-21 15:01:16', 'pl', 'de'),
(30, 4, 'builtin', 19, 'english test 1', '2026-03-20 17:23:51', 'en', 'pl'),
(35, 4, 'builtin', 20, 'english test 2', '2026-03-20 17:12:17', 'en', 'pl'),
(43, 4, 'builtin', 29, 'everyday use vegetables', '2026-03-20 22:58:18', 'en', 'pl'),
(77, 4, 'builtin', 28, 'english test 24b1234bt', '2026-03-20 22:58:27', 'en', 'pl'),
(79, 4, 'builtin', 2, 'Colors', '2026-03-22 13:02:25', 'pl', 'en'),
(80, 4, 'builtin', 3, 'Animals', '2026-03-22 13:02:21', 'pl', 'en'),
(83, 4, 'custom', 30, '3v3v4f', '2026-03-21 21:40:41', 'pl', 'fr'),
(86, 4, 'builtin', 1, 'Basic Greetings', '2026-03-21 15:03:49', 'pl', 'en'),
(117, 6, 'builtin', 3, 'Animals', '2026-04-09 13:35:34', 'pl', 'en'),
(119, 6, 'builtin', 101, 'niemiecki 50/1000', '2026-04-23 22:06:53', 'pl', 'de'),
(120, 6, 'builtin', 1, 'niemiecki 50/1000 - Podstawy i Ludzie', '2026-04-23 22:13:53', 'pl', 'de'),
(121, 6, 'builtin', 21, 'uzupełnienie', '2026-04-23 23:33:11', 'pl', 'de');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `nickname` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `join_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `hours_spent` int(11) DEFAULT 0,
  `xp_points` int(11) DEFAULT 0,
  `learned_words` int(11) DEFAULT 0,
  `streak` int(11) DEFAULT 0,
  `last_activity` date DEFAULT NULL,
  `user_language` varchar(10) DEFAULT 'en',
  `total_time_seconds` int(11) DEFAULT 0,
  `theme_color` varchar(10) DEFAULT '#00da50'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `nickname`, `email`, `password`, `join_date`, `hours_spent`, `xp_points`, `learned_words`, `streak`, `last_activity`, `user_language`, `total_time_seconds`, `theme_color`) VALUES
(1, 'nicepolarbear', 'nicepolarbear@gmail.com', 'qwerty', '2026-01-18 17:45:55', 0, 45, NULL, 1, '2026-01-18', 'en', 0, '#00da50'),
(3, 'niger', 'niger@gmail.com', 'niger', '2026-01-18 18:11:26', 0, 300, NULL, 2, '2026-03-03', 'pl', 0, '#ff0000'),
(4, 'hanczon', 'hanczon@gmail.com', 'hanczon', '2026-03-03 08:10:20', 0, 585, 2, 2, '2026-03-21', 'pl', 204, '#00FFFF'),
(6, 'efn', 'niger2@gmail.com', 'niger2', '2026-03-03 08:34:05', 0, 810, 10, 1, '2026-04-24', 'en', 1040, '#00da50');

-- --------------------------------------------------------

--
-- Table structure for table `user_achievements`
--

CREATE TABLE `user_achievements` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `achievement_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_test_streaks`
--

CREATE TABLE `user_test_streaks` (
  `user_id` int(11) NOT NULL,
  `test_type` enum('builtin','custom') NOT NULL,
  `test_id` int(11) NOT NULL,
  `streak` int(11) DEFAULT 0,
  `is_learned` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_test_streaks`
--

INSERT INTO `user_test_streaks` (`user_id`, `test_type`, `test_id`, `streak`, `is_learned`) VALUES
(4, 'builtin', 2, 1, 0),
(4, 'builtin', 3, 3, 0);

-- --------------------------------------------------------

--
-- Table structure for table `user_words`
--

CREATE TABLE `user_words` (
  `id` int(11) NOT NULL,
  `list_id` int(11) NOT NULL,
  `word_1` varchar(255) NOT NULL,
  `word_2` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_words`
--

INSERT INTO `user_words` (`id`, `list_id`, `word_1`, `word_2`) VALUES
(9, 1, '314f3f34f', '134f314f1'),
(10, 1, '123', '321'),
(11, 1, '213', '123'),
(12, 1, '123222', '12311'),
(15, 4, 'apple', 'jabłko'),
(17, 5, 'apple', 'jabłko'),
(18, 5, 'banana', 'banan'),
(19, 5, 'mango', 'mango'),
(23, 8, 'mango', 'mango'),
(24, 9, 'apyl', 'jabyłko'),
(26, 13, 'apple', 'jabłki'),
(27, 13, '21r3f', '123f3f34'),
(28, 13, '3f34f3', '34v34v'),
(30, 16, 'jabłko', 'apple'),
(190, 17, 'jabłko', 'apfel'),
(191, 30, 'dzień dobry', 'bonjour');

-- --------------------------------------------------------

--
-- Table structure for table `user_word_streaks`
--

CREATE TABLE `user_word_streaks` (
  `user_id` int(11) NOT NULL,
  `word_string` varchar(255) NOT NULL,
  `streak` int(11) DEFAULT 0,
  `is_learned` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_word_streaks`
--

INSERT INTO `user_word_streaks` (`user_id`, `word_string`, `streak`, `is_learned`) VALUES
(4, 'bird', 3, 1),
(4, 'black', 1, 0),
(4, 'blue', 2, 0),
(4, 'cat', 0, 0),
(4, 'dog', 0, 0),
(4, 'fish', 0, 0),
(4, 'green', 3, 1),
(4, 'horse', 0, 0),
(4, 'red', 1, 0),
(4, 'yellow', 1, 0),
(6, 'als', 3, 1),
(6, 'bis', 3, 1),
(6, 'damit', 3, 1),
(6, 'falls', 3, 1),
(6, 'man', 3, 1),
(6, 'obwohl', 3, 1),
(6, 'seitdem', 3, 1),
(6, 'während', 3, 1),
(6, 'weil', 3, 1),
(6, 'wenn', 3, 1);

-- --------------------------------------------------------

--
-- Table structure for table `word_lists`
--

CREATE TABLE `word_lists` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `list_name` varchar(100) NOT NULL,
  `lang_from` varchar(10) NOT NULL DEFAULT 'pl',
  `lang_to` varchar(10) NOT NULL DEFAULT 'en',
  `status` enum('editing','ready') DEFAULT 'editing',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `level` enum('A1','A2','B1','B2','C1','C2','mixed') DEFAULT 'mixed',
  `word_type` enum('noun','verb','adjective','other','mixed') DEFAULT 'mixed'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `word_lists`
--

INSERT INTO `word_lists` (`id`, `user_id`, `list_name`, `lang_from`, `lang_to`, `status`, `created_at`, `level`, `word_type`) VALUES
(1, 3, 'nigers', 'pl', 'en', 'ready', '2026-02-10 14:02:09', 'mixed', 'mixed'),
(4, 3, '123333', 'pl', 'en', 'ready', '2026-02-10 22:05:40', 'mixed', 'mixed'),
(5, 3, 'efn67', 'pl', 'en', 'ready', '2026-02-10 22:22:44', 'mixed', 'mixed'),
(8, 3, 'epstein fuck niggers', 'pl', 'en', 'ready', '2026-02-11 22:18:48', 'mixed', 'mixed'),
(9, 3, '676767', 'pl', 'en', 'ready', '2026-02-12 19:29:07', 'mixed', 'mixed'),
(13, 3, 'niger', 'pl', 'en', 'ready', '2026-02-19 09:32:43', 'mixed', 'mixed'),
(16, 3, '123', 'pl', 'en', 'ready', '2026-03-03 07:46:31', 'mixed', 'mixed'),
(17, 4, '123', 'pl', 'de', 'ready', '2026-03-03 16:06:53', 'mixed', 'mixed'),
(30, 4, '3v3v4f23 3oivuber erwioercvb euievbeivu', 'pl', 'fr', 'ready', '2026-03-21 15:01:31', 'mixed', 'mixed');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_daily_activity` (`user_id`,`activity_date`);

--
-- Indexes for table `friends`
--
ALTER TABLE `friends`
  ADD PRIMARY KEY (`user_id`,`friend_id`),
  ADD KEY `friend_id` (`friend_id`);

--
-- Indexes for table `hourly_logs`
--
ALTER TABLE `hourly_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_hour` (`user_id`,`log_date`,`log_hour`);

--
-- Indexes for table `public_words`
--
ALTER TABLE `public_words`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_german_word` (`word_2`),
  ADD KEY `list_id` (`list_id`);

--
-- Indexes for table `public_word_lists`
--
ALTER TABLE `public_word_lists`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `test_history`
--
ALTER TABLE `test_history`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_history` (`user_id`,`test_type`,`test_reference_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nickname` (`nickname`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_achievements`
--
ALTER TABLE `user_achievements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `user_test_streaks`
--
ALTER TABLE `user_test_streaks`
  ADD PRIMARY KEY (`user_id`,`test_type`,`test_id`);

--
-- Indexes for table `user_words`
--
ALTER TABLE `user_words`
  ADD PRIMARY KEY (`id`),
  ADD KEY `list_id` (`list_id`);

--
-- Indexes for table `user_word_streaks`
--
ALTER TABLE `user_word_streaks`
  ADD PRIMARY KEY (`user_id`,`word_string`);

--
-- Indexes for table `word_lists`
--
ALTER TABLE `word_lists`
  ADD PRIMARY KEY (`id`),
  ADD KEY `word_lists_ibfk_1` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=101;

--
-- AUTO_INCREMENT for table `hourly_logs`
--
ALTER TABLE `hourly_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `public_words`
--
ALTER TABLE `public_words`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1817;

--
-- AUTO_INCREMENT for table `public_word_lists`
--
ALTER TABLE `public_word_lists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=105;

--
-- AUTO_INCREMENT for table `test_history`
--
ALTER TABLE `test_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=125;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `user_achievements`
--
ALTER TABLE `user_achievements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_words`
--
ALTER TABLE `user_words`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=193;

--
-- AUTO_INCREMENT for table `word_lists`
--
ALTER TABLE `word_lists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `friends`
--
ALTER TABLE `friends`
  ADD CONSTRAINT `friends_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `friends_ibfk_2` FOREIGN KEY (`friend_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `public_words`
--
ALTER TABLE `public_words`
  ADD CONSTRAINT `public_words_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `public_word_lists` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `test_history`
--
ALTER TABLE `test_history`
  ADD CONSTRAINT `test_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_achievements`
--
ALTER TABLE `user_achievements`
  ADD CONSTRAINT `user_achievements_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_words`
--
ALTER TABLE `user_words`
  ADD CONSTRAINT `user_words_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `word_lists` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `word_lists`
--
ALTER TABLE `word_lists`
  ADD CONSTRAINT `word_lists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
