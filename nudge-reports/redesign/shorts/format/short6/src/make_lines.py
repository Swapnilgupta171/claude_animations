SAY_LINE = {}
SAY = {'2021.': 'twenty twenty-one.', '2023.': 'twenty twenty-three.', '2019,': 'twenty nineteen,', '93%': 'ninety-three percent', 'CNBC': 'C.N.B.C.'}
def say(w, extra=None):
    return SAY.get(w, w)
