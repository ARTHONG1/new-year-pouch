"""Optional: regenerate the committed headline subset from the project's OFL font (fonttools, brotli)."""
from fontTools import subset
from fontTools.ttLib import TTFont
font=TTFont('node_modules/@fontsource/gowun-batang/files/gowun-batang-korean-700-normal.woff2')
options=subset.Options()
options.recalc_timestamp=False
subsetter=subset.Subsetter(options=options)
subsetter.populate(text='2027 정미년 · 붉은 양의 해 올해, 어떤 복을 보내고 싶나요? 건강 행복 도전 이 복으로 편지 쓰기 직접 꾸미기 받는 모습 미리 보기 새해 복 많이 받으세요 도착했어요 복주머니가 완성됐어요 마음 한 줄에 가지 님이 보낸 열기 답장 선물하기 링크 복사 공유하기 가입 없이 무료로 수 있어요 사랑하는 분께 청운학 설중매 새벽빛 첫빛 친구들 선생님 께 드림 당신에게 복을 보냅니다')
subsetter.subset(font)
for idx,name in [(1,'Seonha Greeting'),(4,'Seonha Greeting'),(6,'SeonhaGreeting')]:
    for record in font['name'].names:
        if record.nameID==idx: record.string=name.encode(record.getEncoding())
font.save('greeting.woff2')
print('headline glyphs',len(font.getBestCmap()))
