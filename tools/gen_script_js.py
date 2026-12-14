import sys, json; import os; sys.path.insert(0, os.path.dirname(__file__))
from script_data import *
def conv(lines,prefix):
    out=[]
    for n,(scene,sp,text,sub,use,note) in enumerate(lines,1):
        f=f'{prefix}_{n:02d}_{sp}'
        out.append({'n':n,'who':sp,'text':text,'sub':sub,'file':f})
    return out
S={str(e):conv(EP[e][1],f'ep{e}') for e in (1,2,3)}
S['common']=conv(COMMON,'common')
E={}
for e in (1,2,3):
    for i,(l,en,ko) in enumerate(EXPR[e],1): E[en]={'file':f'expr_ep{e}_{i:02d}','ko':ko,'lesson':l,'ep':e}
E["It's okay. Let's talk together."]={'file':'expr_extra_01','ko':'괜찮아요. 함께 이야기해요.','lesson':'L12','ep':3}
js='// 자동 생성: 음성 대본 시트와 같은 번호·파일 이름 (tools/gen_script_js.py)\n'
js+='export const SCRIPT = '+json.dumps(S,ensure_ascii=False,indent=0)+';\n'
js+='export const EXPR = '+json.dumps(E,ensure_ascii=False,indent=0)+';\n'
js+='export const TITLES = '+json.dumps({e:EP[e][0] for e in (1,2,3)},ensure_ascii=False)+';\n'
open(os.path.join(os.path.dirname(__file__), '..', 'detective', 'data', 'script.js'),'w').write(js)
print(len(js))
