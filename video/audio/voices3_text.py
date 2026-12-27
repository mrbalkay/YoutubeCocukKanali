"""Altyazılar (repliklerin ekrandaki hâli)"""
import re, ast
src = open('voices3.py').read(); d = ast.literal_eval(src[src.index('L = {') + 4:src.index("if __name__")].strip())
TEXT = {k: t for c in d.values() for k, t in c.items()}
TEXT.update({'h1': 'Selam! Ben Hapşu!', 'h2': 'Eyvah, burnum kaşındı!', 'h3': 'Haa... haaa... hapşuuu!', 'c1': 'Merhaba! Ben Çilek!', 'v1': 'Vıdı vıdı vıdı?', 'b1': 'Bıdı! Bıdı bıdı!', 'v2': 'Vıdı! Vıdı vıdı!', 'v3': '', 'k15': '', 'b5': ''})
