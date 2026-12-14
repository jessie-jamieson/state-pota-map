import re,sys,glob
calls=open('data/raw/calls.txt').read().strip().split(',')
bad=0;n=0;tot=0;parks=0
for f in sorted(glob.glob('data/raw/c[0-9].txt')):
    for line in open(f).read().strip().split('/'):
        head,body=line.split('|'); ref,cs=head.split('#'); cnt,sm=map(int,cs.split('.')); c=0;s=0
        for g in (body.split(';') if body else []):
            ci,es=g.split(':'); assert int(ci)<len(calls),ci
            for e in es.split(','):
                m=re.fullmatch(r'(\d{1,3})(?:C(\d+))?(?:D(\d+))?(?:P(\d+))?',e); assert m and 1<=int(m[1])<=348,(ref,e)
                c+=1; s+=sum(int(x) for x in m.groups()[1:] if x)
        parks+=1;n+=c;tot+=s
        if (c,s)!=(cnt,sm): bad+=1; print('MISMATCH',f,ref,c,s,'expected',cnt,sm)
print('calls',len(calls),'parks',parks,'entries',n,'contacts',tot,'bad',bad)
