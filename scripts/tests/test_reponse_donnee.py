"""Contrôle des questions dont l'énoncé donne la réponse (story #222)."""
import json
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPTS))

import build_bibliotheque as bb  # noqa: E402

LECONS = json.loads((SCRIPTS.parent / "app/bibliotheque.json").read_text(encoding="utf-8"))


def une_lecon(*exercices):
    return {"id": "fr-test", "exercices": list(exercices)}


def test_une_bulle_dont_la_question_ecrit_seulement_la_reponse_donne_la_reponse():
    lecon = une_lecon(bb.bulles("t", [("Le petit du chat est le chaton. Comment s'appelle le petit du chat ?", ["le chaton", "le chiot", "le poussin"])]))

    assert bb.reponses_donnees(lecon) == [("Le petit du chat est le chaton. Comment s'appelle le petit du chat ?", "le chaton")]


def test_une_bulle_dont_la_question_ecrit_aussi_les_autres_choix_ne_donne_pas_la_reponse():
    lecon = une_lecon(bb.bulles("t", [("Dans « Le chat boit du lait », quel est le verbe ?", ["boit", "chat", "lait"])]))

    assert bb.reponses_donnees(lecon) == []


def test_une_bulle_dont_la_question_n_ecrit_pas_la_reponse_ne_la_donne_pas():
    lecon = une_lecon(bb.bulles("t", [("Combien de pattes a une araignée ?", ["8", "6", "4"])]))

    assert bb.reponses_donnees(lecon) == []


def test_la_reponse_n_est_reconnue_que_comme_un_mot_entier():
    lecon = une_lecon(bb.bulles("t", [("Une souris, des souris. Un chat, des …", ["chats", "chat", "chatx"])]))

    assert bb.reponses_donnees(lecon) == []


def test_un_nombre_dans_une_fraction_ou_un_decimal_n_est_pas_la_reponse_ecrite():
    lecon = une_lecon(bb.bulles("t", [("1/4 + 3/4 = ?", ["1", "4/8", "2"]), ("Arrondis 15,4 à l'unité.", ["15", "16", "14"])]))

    assert bb.reponses_donnees(lecon) == []


def test_a_et_a_accentue_sont_deux_mots_differents():
    lecon = une_lecon(bb.bulles("t", [("Il va à la piscine. Il … faim.", ["a", "à"])]))

    assert bb.reponses_donnees(lecon) == []


def test_une_question_de_lecture_ou_d_ecoute_qui_ecrit_la_reponse_la_donne():
    lecture = bb.lecture("t", "Plume est un chat gris.", [("Plume est gris. De quelle couleur est Plume ?", ["gris", "noir"])])
    ecoute = {"type": "ecoute", "titre": "t", "items": [{"dire": "dog", "question": "Dog veut dire chien. Que veut dire dog ?", "choix": ["chien", "chat"], "reponse": "chien"}]}

    assert bb.reponses_donnees(une_lecon(lecture, ecoute)) == [
        ("Plume est gris. De quelle couleur est Plume ?", "gris"),
        ("Dog veut dire chien. Que veut dire dog ?", "chien"),
    ]


def test_un_ordre_dont_la_consigne_ecrit_le_mot_a_reconstituer_donne_la_reponse():
    lecon = une_lecon(bb.ordre("t", "Remets les syllabes dans l'ordre pour écrire « lapin ».", ["la", "pin"]))

    assert bb.reponses_donnees(lecon) == [("Remets les syllabes dans l'ordre pour écrire « lapin ».", "la pin")]


def test_un_ordre_dont_la_consigne_ecrit_la_phrase_a_reconstituer_donne_la_reponse():
    lecon = une_lecon(bb.ordre("t", "Touche les mots pour écrire : « Le chat dort. »", ["Le", "chat", "dort."]))

    assert bb.reponses_donnees(lecon) == [("Touche les mots pour écrire : « Le chat dort. »", "Le chat dort.")]


def test_un_ordre_dont_la_consigne_ne_donne_que_la_phrase_a_transformer_ne_donne_pas_la_reponse():
    lecon = une_lecon(bb.ordre("t", "Écris à la forme négative : « Lumi regarde la lune. »", ["Lumi", "ne", "regarde", "pas", "la lune."]))

    assert bb.reponses_donnees(lecon) == []


def test_un_texte_a_trous_qui_ecrit_le_mot_attendu_hors_de_son_trou_donne_la_reponse():
    lecon = une_lecon(bb.trous("t", "Complète.", "Le chat dort. Le [chat] mange.", ["chien"]))

    assert bb.reponses_donnees(lecon) == [("Le chat dort. Le [chat] mange.", "chat")]


def test_un_mot_attendu_dans_plusieurs_trous_ne_donne_pas_la_reponse():
    lecon = une_lecon(bb.trous("t", "Choisis « a » ou « à ».", "Lina [a] un chat. Elle va [à] la piscine. Tom [a] faim.", ["a", "à"]))

    assert bb.reponses_donnees(lecon) == []


def test_une_question_en_exception_justifiee_n_est_pas_signalee():
    lecon = {"id": "fr-test", "exercices": [bb.bulles("t", [("Une souris, des …", ["souris", "sourix"])])]}
    exceptions = {("fr-test", "Une souris, des …"): "le pluriel ne change pas"}

    assert bb.reponses_donnees_sans_exception([lecon], exceptions) == []


def test_une_question_hors_exception_est_signalee_avec_sa_lecon():
    lecon = {"id": "fr-test", "exercices": [bb.bulles("t", [("Une souris, des …", ["souris", "sourix"])])]}

    assert bb.reponses_donnees_sans_exception([lecon], {}) == [
        "fr-test : l'énoncé « Une souris, des … » donne la réponse « souris » (réécrire la question, ou la justifier dans EXCEPTIONS_DE_REPONSE_DONNEE)"]


def test_une_exception_qui_ne_correspond_plus_a_aucune_question_est_signalee():
    exceptions = {("fr-test", "Une souris, des …"): "le pluriel ne change pas"}

    assert bb.reponses_donnees_sans_exception([une_lecon()], exceptions) == [
        "fr-test : l'exception « Une souris, des … » ne correspond plus à aucune question qui donne la réponse (la retirer)"]


def test_chaque_exception_est_justifiee():
    assert all(raison.strip() for raison in bb.EXCEPTIONS_DE_REPONSE_DONNEE.values())


def test_la_bibliotheque_ne_contient_aucune_question_qui_donne_la_reponse_hors_exceptions():
    assert bb.reponses_donnees_sans_exception(LECONS, bb.EXCEPTIONS_DE_REPONSE_DONNEE) == []
