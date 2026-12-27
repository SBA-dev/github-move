"""Construit la bibliothèque de leçons (app/bibliotheque.json) à partir des leçons écrites dans scripts/lecons/.

Chaque leçon est rattachée à une section de app/programmes-index.json (à reconstruire d'abord avec
scripts/index_programmes.py). La citation du programme n'est jamais écrite à la main : le script choisit,
dans le texte officiel de la section, la phrase qui contient le plus de mots-clés donnés par la leçon,
et la recopie mot pour mot. Le script s'arrête si une section n'existe pas ou ne couvre pas le niveau.

Les leçons déjà présentes dans la bibliothèque (écrites et vérifiées à la main) sont conservées telles quelles.

Usage : python3 scripts/build_bibliotheque.py
"""
import importlib
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "app" / "bibliotheque.json"
INDEX = {e["id"]: e for e in json.loads((ROOT / "app" / "programmes-index.json").read_text(encoding="utf-8"))}
ORDRES = {"ma-cp-addition-posee": 57, "ma-cp-monnaie": 31, "ma-cp-formes": 41, "ma-cp-heures": 51}   # leçons écrites à la main, replacées dans la progression du guide
MODULES = ["francais", "francais2", "maths", "maths2", "maths_cp", "sciences", "histoire", "anglais",
           "complements_francais_c2", "complements_francais_c3", "complements_maths_cp_ce1", "complements_maths_ce2",
           "complements_maths_c3", "complements_sciences", "complements_histoire_emc", "complements_anglais"]


def norm(s):
    return unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()


GUIDES = {
    "cp-maths": ("Pour enseigner les nombres, le calcul et la résolution de problèmes au CP", "guide-pour-enseigner-les-nombres-le-calcul-et-la-resolution-de-problemes-au-cp-68664"),
    "cp-lecture": ("Pour enseigner la lecture et l'écriture au CP", "guide-pour-enseigner-la-lecture-et-l-ecriture-au-cp-67854"),
    "ce1-lecture": ("Pour enseigner la lecture et l'écriture au CE1", "guide-pour-enseigner-la-lecture-et-l-ecriture-au-ce1-67857"),
    "cm-problemes": ("La résolution de problèmes mathématiques au cours moyen", "guide-resolution-de-problemes-cours-moyen-90990"),
    "cm-comprehension": ("La compréhension au cours moyen", "guide-la-comprehension-au-cours-moyen-91725"),
    "c3-ecriture": ("L'écriture au cycle 3", "men-guide-ecriture-cycle-3-130201"),
    "grammaire": ("La grammaire du français, du CP à la 6e", "guide-la-grammaire-du-francais-du-cp-la-6e-97251"),
    "terminologie": ("La grammaire du français : terminologie grammaticale", "guide-la-grammaire-du-francais-terminologie-grammaticale-67998"),
}
_pages = {}


def _plat(t):
    t = re.sub(r"\u00ad\s*", "", t)   # césures douces de fin de ligne
    return re.sub(r"\s+", " ", t.replace("\u00a0", " ").replace("\u202f", " ")).strip()


def guide_ref(cle, passage):
    """Passage d'un guide fondamental d'Eduscol, vérifié mot pour mot, avec son numéro de page dans le PDF."""
    titre, stem = GUIDES[cle]
    if stem not in _pages:
        _pages[stem] = [_plat(p) for p in (ROOT / "sources" / "texte" / "guides" / f"{stem}.txt").read_text(encoding="utf-8").split("\f")]
    cherche = _plat(passage)
    pages = _pages[stem]
    for i, p in enumerate(pages):
        if cherche in p:
            return {"titre": titre, "page": i + 1, "extrait": cherche, "fichier": f"sources/guides/{stem}.pdf"}
    for i in range(len(pages) - 1):
        if cherche in pages[i] + " " + pages[i + 1]:
            return {"titre": titre, "page": i + 1, "extrait": cherche, "fichier": f"sources/guides/{stem}.pdf"}
    raise SystemExit(f"passage introuvable dans le guide {cle} : {passage}")


def propre(p):
    """Une phrase lisible : majuscule au début, ponctuation à la fin, parenthèses fermées, et pas deux
    colonnes du PDF mélangées (une nouvelle phrase « L'élève… » qui surgit au milieu d'une autre)."""
    melange = re.search(r"[a-zéèàù,]\s+(L’élève|L'élève|Il |Elle |Les élèves|Dès la période|Au plus tard)", p) or re.search(r"\s(du|de|la|le|les|des|un|une|et|à|en)\s*$", p)
    coupe = re.search(r"(grapho|phono|[,:(—-])$", p)   # phrase coupée en fin de ligne
    return p[0].isupper() and not coupe and p.count("(") == p.count(")") and not melange


def citation(section, mots):
    """Phrase du texte officiel de la section qui contient le plus de mots-clés (recopiée telle quelle)."""
    texte = INDEX[section]["extrait"]
    morceaux = re.split(r"(?<=[.;!?])\s+|\s{2,}|•|\||\s[-−—]\s|(?<=[a-zéèêàùûôîç)])\s+(?=[A-ZÉÈÀ][a-zéèêàùûôîç])", texte)
    phrases = [p.strip(" -−—") for p in morceaux if 25 <= len(p.strip(" -−—")) <= 450]
    if not phrases:
        raise SystemExit(f"la section {section} n'a pas de texte")
    best = max(phrases, key=lambda p: (any(norm(m) in norm(p) for m in mots), propre(p), sum(norm(m) in norm(p) for m in mots), -abs(len(p) - 120)))
    if not any(norm(m) in norm(best) for m in mots):
        raise SystemExit(f"Aucune phrase de {section} ne contient {mots}")
    return best


# ---------- Petites fonctions pour écrire les leçons ----------
ERREURS = []


def lecon(id, matiere, niveau, titre, ordre, section, cite, etapes, exercices, competence=None, citation_exacte=None, guide=None):
    for exercice in exercices:
        if exercice["type"] == "trous":
            for mot in trous_sans_deux_choix(exercice):
                ERREURS.append(f"{id} : le trou « {mot} » ne propose pas deux choix (ajouter un distracteur)")
        if exercice["type"] == "conjugaison":
            for forme in formes_mal_formees(exercice):
                ERREURS.append(f"{id} : la forme {forme} de « {exercice['titre']} » n'est pas un pronom et une forme en texte")
        if exercice["type"] == "dictee":
            for mot in mots_dictes_hors_du_clavier(exercice):
                ERREURS.append(f"{id} : le mot dicté « {mot} » a une lettre absente du clavier")
            for mot in mots_dictes_trop_longs(exercice):
                ERREURS.append(f"{id} : le mot dicté « {mot} » a plus de {NOMBRE_MAXIMAL_DE_LETTRES_DICTEES} lettres à écrire")
        if exercice["type"] == "horloge":
            probleme = horloge_mal_formee(exercice, niveau)
            if probleme:
                ERREURS.append(f"{id} : {probleme}")
        if a_trop_d_etiquettes(exercice):
            ERREURS.append(f"{id} : « {exercice['titre']} » a plus de {NOMBRE_MAXIMAL_D_ETIQUETTES} étiquettes")
    try:
        if section not in INDEX:
            raise SystemExit(f"section inconnue {section}")
        if niveau not in INDEX[section]["niveaux"]:
            raise SystemExit(f"la section {section} ne couvre pas le {niveau}")
        if citation_exacte:   # passage choisi à la main : il doit figurer tel quel dans le texte officiel
            if " ".join(citation_exacte.split()) not in " ".join(INDEX[section]["extrait"].split()):
                raise SystemExit(f"citation introuvable dans {section} : {citation_exacte}")
            cit = citation_exacte
        else:
            cit = citation(section, cite)
    except SystemExit as e:
        ERREURS.append(f"{id} : {e}")
        cit = ""
    l = {"id": id, "matiere": matiere, "niveau": niveau, "titre": titre, "ordre": ordre,
         "programme": {"section": section, "citation": cit},
         "lecon": [{"texte": e, "exemples": []} if isinstance(e, str) else {"texte": e[0], "exemples": list(e[1])} for e in etapes],
         "exercices": exercices}
    if competence:
        l["competence"] = competence
    if guide:
        try:
            l["guide"] = guide_ref(*guide)
        except SystemExit as e:
            ERREURS.append(f"{id} : {e}")
    return l


def bulles(titre, questions):
    """questions : (question, [bonne réponse, autres choix…], aide facultative). La première réponse est la bonne."""
    return {"type": "bulles", "titre": titre, "questions": [
        {"question": q[0], "choix": [str(c) for c in q[1]], "reponse": str(q[1][0]), **({"aide": q[2]} if len(q) > 2 else {})} for q in questions]}


def _etiquette(texte, groupe):
    """texte ou (texte, aide) : l'aide facultative est lue après une erreur."""
    if isinstance(texte, str):
        return {"texte": texte, "groupe": groupe}
    return {"texte": texte[0], "groupe": groupe, "aide": texte[1]}


def classer(titre, consigne, groupes):
    """groupes : {nom de la maison: [étiquette ou (étiquette, aide)]}"""
    gs = [{"id": str(i + 1), "nom": n} for i, n in enumerate(groupes)]
    items = [_etiquette(t, str(i + 1)) for i, (n, ts) in enumerate(groupes.items()) for t in ts]
    return {"type": "classer", "titre": titre, "consigne": consigne, "groupes": gs, "items": items}


def dictee(titre, mots):
    return {"type": "dictee", "titre": titre, "mots": [{"mot": m} if isinstance(m, str) else {"mot": m[0], "phrase": m[1]} for m in mots]}


def ordre(titre, consigne, elements):
    return {"type": "ordre", "titre": titre, "consigne": consigne, "elements": elements}


def trous(titre, consigne, texte, distracteurs=()):
    return {"type": "trous", "titre": titre, "consigne": consigne, "texte": texte, "distracteurs": list(distracteurs)}


NOMBRE_MAXIMAL_D_ETIQUETTES = 20


def trous_sans_deux_choix(exercice):
    """Les mots attendus dont le trou ne proposerait pas deux choix (mot attendu + au moins un autre mot différent)."""
    attendus = re.findall(r"\[([^\]]+)\]", exercice["texte"])
    candidats = set(attendus) | set(exercice["distracteurs"])
    return [mot for mot in attendus if not candidats - {mot}]


def a_trop_d_etiquettes(exercice):
    """Un classer ou un ordre de plus de NOMBRE_MAXIMAL_D_ETIQUETTES étiquettes est refusé par le moteur."""
    etiquettes = exercice.get("items") or exercice.get("elements") or []
    return len(etiquettes) > NOMBRE_MAXIMAL_D_ETIQUETTES


TOUCHES_DU_CLAVIER = set("azertyuiopqsdfghjklmwxcvbnéèêàçùëïôâîûœ")
CARACTERES_DEJA_ECRITS = set(" '’-.")
NOMBRE_MAXIMAL_DE_LETTRES_DICTEES = 18


def lettres_a_ecrire(mot):
    return [c for c in mot.lower() if c not in CARACTERES_DEJA_ECRITS]


def mots_dictes_hors_du_clavier(exercice):
    """Les mots dictés dont une lettre à écrire n'est pas sur le clavier de l'enfant."""
    return [m["mot"] for m in exercice["mots"] if not set(lettres_a_ecrire(m["mot"])) <= TOUCHES_DU_CLAVIER]


def mots_dictes_trop_longs(exercice):
    """Les mots dictés de plus de NOMBRE_MAXIMAL_DE_LETTRES_DICTEES lettres à écrire."""
    return [m["mot"] for m in exercice["mots"] if len(lettres_a_ecrire(m["mot"])) > NOMBRE_MAXIMAL_DE_LETTRES_DICTEES]


PRONOMS_PAR_DEFAUT = ["je", "tu", "il", "nous", "vous", "ils"]


def formes_mal_formees(exercice):
    """Les formes dont le pronom n'est pas un texte, ou dont la forme n'est pas un texte non vide."""
    return [f for f in exercice["formes"] if not isinstance(f["pronom"], str) or not isinstance(f["forme"], str) or not f["forme"] or not f["pronom"]]


def conjugaison(verbe, temps, formes, distracteurs=(), titre=None):
    if all(isinstance(f, str) for f in formes) and len(formes) == 6:
        formes = zip(PRONOMS_PAR_DEFAUT, formes)
    fs = [{"pronom": p, "forme": f} for p, f in formes]
    return {"type": "conjugaison", "titre": titre or f"{verbe.capitalize()} au {temps}", "verbe": verbe, "temps": temps, "formes": fs, "distracteurs": list(distracteurs)}


def lecture(titre, texte, questions):
    return {"type": "lecture", "titre": titre, "texte": texte, "questions": bulles("", questions)["questions"]}


def memoriser(titre, auteur, vers):
    return {"type": "memoriser", "titre": titre, "auteur": auteur, "vers": vers}


def calcul(titre, operations=None, **gen):
    """operations : [(« 7 + 5 », 12), …] ; ou générateur : op, a=[min, max], b=[min, max], combien, cible."""
    if operations:
        return {"type": "calcul", "titre": titre, "operations": [{"q": q, "r": r, **({"aide": a[0]} if a else {})} for q, r, *a in operations]}
    return {"type": "calcul", "titre": titre, "generateur": {"combien": 6, **gen}}


def fluence(titre, duree=60, **gen):
    return {"type": "fluence", "titre": titre, "duree": duree, "generateur": gen}


def addition(titre, operations, etapes=("poser", "calculer")):
    return {"type": "addition", "titre": titre, "operations": operations, "etapes": list(etapes)}


def boite(titre, items):
    """items : (a, b) pour ajouter, (a, "-", b) pour retirer."""
    return {"type": "boite", "titre": titre, "items": [{"a": i[0], "op": "-", "b": i[2]} if len(i) == 3 else {"a": i[0], "op": "+", "b": i[1]} for i in items]}


def barres(titre, items):
    """items : dicts {enonce, type?, parties/tout | grand/petit/ecart/noms | nb/valeur/total, aide?, phrase?} — None = ce qu'on cherche."""
    return {"type": "barres", "titre": titre, "items": items}


PAS_DE_LA_PRECISION = {"heure": 3600, "demi-heure": 1800, "quart-d-heure": 900, "cinq-minutes": 300, "minute": 60, "seconde": 1}
PRECISION_PAR_NIVEAU = {"CP": "heure", "CE1": "quart-d-heure", "CE2": "minute", "CM1": "minute", "CM2": "seconde"}
MODES_DE_L_HORLOGE = ("lire", "placer")
MOMENTS_DE_LA_JOURNEE = ("matin", "apres-midi")
ECRITURE_DE_L_HEURE = re.compile(r"^(\d{1,2}):(\d{2})(?::(\d{2}))?$")
DERNIERE_HEURE_A_PLACER_AU_CP = 12
HEURES_SUR_LE_CADRAN = 12


def precision_par_defaut(niveau):
    return PRECISION_PAR_NIVEAU[niveau]


def horloge(titre, mode, heures, precision=None, consigne=None):
    """heures : "H:MM" ou "H:MM:SS", ou (heure, moment, aide facultative) avec moment « matin » ou « apres-midi »."""
    items = []
    for h in heures:
        heure, *reste = (h,) if isinstance(h, str) else h
        item = {"heure": heure}
        for cle, valeur in zip(("moment", "aide"), reste):
            item[cle] = valeur
        items.append(item)
    exercice = {"type": "horloge", "titre": titre, "mode": mode, "items": items}
    if precision:
        exercice["precision"] = precision
    if consigne:
        exercice["consigne"] = consigne
    return exercice


def _heure_lue(ecriture):
    """(heures, minutes, secondes), ou None si l'écriture n'est pas « H:MM » ou « H:MM:SS » dans la journée."""
    lue = ECRITURE_DE_L_HEURE.match(ecriture) if isinstance(ecriture, str) else None
    if not lue:
        return None
    h, m, s = int(lue[1]), int(lue[2]), int(lue[3] or 0)
    return (h, m, s) if h <= 23 and m <= 59 and s <= 59 else None


def horloge_mal_formee(exercice, niveau):
    """Premier défaut d'un exercice horloge (mêmes règles que le domaine TypeScript), ou None."""
    if exercice.get("mode") not in MODES_DE_L_HORLOGE:
        return f"le mode de l'horloge doit être l'un de : {', '.join(MODES_DE_L_HORLOGE)}"
    precision = exercice.get("precision", precision_par_defaut(niveau))
    if precision not in PAS_DE_LA_PRECISION:
        return f"la précision « {precision} » doit être l'une de : {', '.join(PAS_DE_LA_PRECISION)}"
    if PAS_DE_LA_PRECISION[precision] < PAS_DE_LA_PRECISION[precision_par_defaut(niveau)]:
        return f"la précision « {precision} » est trop fine pour le {niveau}"
    if not exercice.get("items"):
        return "l'exercice d'horloge n'a aucun item"
    deja_vues = set()
    for item in exercice["items"]:
        heure = _heure_lue(item.get("heure"))
        if heure is None:
            return f"l'heure « {item.get('heure')} » doit s'écrire « H:MM » ou « H:MM:SS » dans la journée"
        h, m, s = heure
        if heure == (0, 0, 0):
            return "minuit n'est pas permis"
        if (m * 60 + s) % PAS_DE_LA_PRECISION[precision]:
            return f"l'heure « {item['heure']} » ne respecte pas la précision « {precision} »"
        if item.get("moment", MOMENTS_DE_LA_JOURNEE[0]) not in MOMENTS_DE_LA_JOURNEE:
            return f"le moment doit être l'un de : {', '.join(MOMENTS_DE_LA_JOURNEE)}"
        if exercice["mode"] == "placer" and niveau == "CP" and h > DERNIERE_HEURE_A_PLACER_AU_CP:
            return "au CP, l'heure à placer est inférieure ou égale à 12 h"
        sur_le_cadran = (h % HEURES_SUR_LE_CADRAN, m, s)
        if sur_le_cadran in deja_vues:
            return "deux items montrent la même heure sur le cadran"
        deja_vues.add(sur_le_cadran)
    return None


EXCEPTIONS_DE_REPONSE_DONNEE = {
    # (identifiant de la leçon, énoncé) : pourquoi la réponse peut y être écrite
    ("fr-ce1-pluriel-noms", "Une souris, des …"):
        "pluriel invariable : savoir que le nom ne change pas est la notion travaillée, les autres choix sont des pluriels fautifs",
    ("ma-ce2-nombres-10000", "Combien de milliers dans 6 302 ?"):
        "trouver le chiffre des milliers parmi les chiffres écrits du nombre est la notion travaillée",
    ("ma-ce2-fractions-egales", "Un segment mesure 2 unités et 1/4 d'unité. Il est plus long que…"):
        "comparer une longueur à sa partie entière est la notion travaillée",
    ("ma-cm1-tableau-numeration", "346 582 = [300 000] + [40 000] + 6 000 + 500 + 80 + 2. 10 dizaines de mille font 1 [centaine de mille]. Dans 728 000, il y a [728] milliers."):
        "lire le nombre de milliers dans l'écriture du nombre est la notion travaillée",
}
TYPES_A_QUESTIONS = {"bulles": "questions", "lecture": "questions", "ecoute": "items"}


def _ecrit(texte, mot):
    """Vrai si le texte écrit le mot en entier (casse ignorée), sans le prendre dans un mot ou un nombre plus long
    (« 1 » n'est pas écrit dans « 1/4 », ni « 15 » dans « 15,4 »)."""
    def plat(s):
        return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s).replace("’", "'").lower()).strip()
    mot = plat(mot)
    return bool(mot) and re.search(r"(?<![\w/,.])" + re.escape(mot) + r"(?![\w/]|[,.]\d)", plat(texte)) is not None


def reponses_donnees(lecon):
    """Les questions de la leçon dont l'énoncé écrit la réponse attendue : [(énoncé, réponse)].
    - bulles, lecture, écoute : la question écrit la réponse et aucun autre choix ;
    - ordre : la consigne écrit la suite à reconstituer ;
    - trous : le texte écrit un mot attendu hors de ses trous."""
    donnees = []
    for exercice in lecon["exercices"]:
        cle = TYPES_A_QUESTIONS.get(exercice["type"])
        for q in exercice.get(cle, []) if cle else []:
            question, reponse = q.get("question", ""), q["reponse"]
            if _ecrit(question, reponse) and not any(_ecrit(question, c) for c in q["choix"] if c != reponse):
                donnees.append((question, reponse))
        if exercice["type"] == "ordre":
            elements = exercice["elements"]
            if any(_ecrit(exercice["consigne"], separateur.join(elements)) for separateur in ("", " ")):
                donnees.append((exercice["consigne"], " ".join(elements)))
        if exercice["type"] == "trous":
            hors_des_trous = re.sub(r"\[[^\]]+\]", " ", exercice["texte"])
            for mot in dict.fromkeys(re.findall(r"\[([^\]]+)\]", exercice["texte"])):
                if _ecrit(hors_des_trous, mot):
                    donnees.append((exercice["texte"], mot))
    return donnees


def reponses_donnees_sans_exception(lecons, exceptions):
    """Erreurs du build : questions qui donnent la réponse hors exceptions, et exceptions qui ne servent plus."""
    erreurs, vues = [], set()
    for lecon in lecons:
        for enonce, reponse in reponses_donnees(lecon):
            vues.add((lecon["id"], enonce))
            if (lecon["id"], enonce) not in exceptions:
                erreurs.append(f"{lecon['id']} : l'énoncé « {enonce} » donne la réponse « {reponse} » "
                               "(réécrire la question, ou la justifier dans EXCEPTIONS_DE_REPONSE_DONNEE)")
    for id, enonce in exceptions:
        if (id, enonce) not in vues:
            erreurs.append(f"{id} : l'exception « {enonce} » ne correspond plus à aucune question qui donne la réponse (la retirer)")
    return erreurs


def ecoute(titre, items, langue="en-GB"):
    """items : (mot anglais, bonne traduction, autres choix…)"""
    return {"type": "ecoute", "titre": titre, "langue": langue, "items": [
        {"dire": d, "question": "Écoute bien. Que veut dire ce mot ?" if " " not in d else "Écoute bien. Que veut dire cette phrase ?", "choix": list(c), "reponse": c[0]} for d, *c in items]}


def main():
    sys.path.insert(0, str(Path(__file__).parent))
    existing = json.loads(LIB.read_text(encoding="utf-8"))
    keep = {l["id"]: l for l in existing if not l.get("genere")}
    lessons = list(keep.values())
    for m in MODULES:
        mod = importlib.import_module(f"lecons.{m}")
        for l in mod.LECONS:
            if l["id"] in keep:
                raise SystemExit(f"identifiant déjà utilisé : {l['id']}")
            l["genere"] = True
            lessons.append(l)
    import build_bibliotheque as bb   # les leçons sont construites par ce module importé
    if bb.ERREURS:
        raise SystemExit("\n".join(bb.ERREURS))
    for l in lessons:
        if l["id"] in ORDRES:
            l["ordre"] = ORDRES[l["id"]]
    ids = [l["id"] for l in lessons]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        raise SystemExit(f"identifiants en double : {dup}")
    for l in lessons:
        for ex in l["exercices"]:
            for q in ex.get("questions", []):
                assert q["reponse"] in q["choix"], (l["id"], q)
                assert len(set(q["choix"])) == len(q["choix"]), (l["id"], q)
            for it in ex.get("items", []):
                if ex["type"] == "ecoute":
                    assert len(set(it["choix"])) == len(it["choix"]), (l["id"], it)
    reponses_donnees_en_erreur = reponses_donnees_sans_exception(lessons, EXCEPTIONS_DE_REPONSE_DONNEE)
    if reponses_donnees_en_erreur:
        raise SystemExit("\n".join(reponses_donnees_en_erreur))
    order = {m: i for i, m in enumerate(["francais", "maths", "sciences", "histoire", "anglais", "emc"])}
    lv = ["CP", "CE1", "CE2", "CM1", "CM2"]
    lessons.sort(key=lambda l: (order.get(l["matiere"], 9), lv.index(l["niveau"]), l["ordre"]))
    LIB.write_text(json.dumps(lessons, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    from collections import Counter
    c = Counter((l["matiere"], l["niveau"]) for l in lessons)
    print(f"{len(lessons)} leçons -> {LIB.relative_to(ROOT)}")
    for m in order:
        print(f"  {m:9}", " ".join(f"{n}:{c.get((m, n), 0):2}" for n in lv))


if __name__ == "__main__":
    main()
