import os, sys  # les chemins partent du dépôt
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banc import Banc
b = Banc(w=390, h=844, mobile=True)
b.js("()=>Jeu.essai.fige()"); b.js("()=>Jeu.essai.equipe('eve')"); b.js("()=>Jeu.essai.depart()"); b.js("()=>{ Jeu.essai.cmd.gaz = true; }")
for k in range(15): b.js("()=>{ for (let i=0;i<120;i++) Jeu.essai.pas(1); Jeu.essai.dessine(); }")
print(b.js("()=>({ chrono: +Jeu.essai.chrono.toFixed(1), s: +Jeu.essai.kart.s.toFixed(1), bosse: Ville.bosse(130.5, -2), sol: Ville.sousRoues(130.5, -2).h, sensVue: Jeu.essai.pietons.sensVue, karts: Object.keys(Jeu.essai.MODS).map(k => [k, Jeu.essai.MODS[k].proche]) })"))
b.dit(); print("erreurs :", len(b.err)); b.fin()
