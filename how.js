'use strict';
/* The "Method and accuracy" sheet.  Numbers come from d/meta.json. */
const HOW = (() => {
const tab = (h, r, c = '') => `<div class="wide"><table class="${c}"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.map(q => `<tr>${q.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const sw = (c, t, f) => `<i class="sw" style="background:${f.rgb(c)}"></i>${t}`;
const st = (M, f, w) => tab(w, [2, 1, 0, 3, 4, 5].map(i => [sw(M.rang.holat[i], f.W.holat[i], f), f.W.holatT[i]]), 'rule');
const soil = (M, f, w) => tab(w, [['0,3', 0], ['0,3–1,0', 1], ['1,0–2,0', 2], ['2,0–3,0', 3], ['3,0', 4]].map(([v, i]) => [sw(M.rang.shor[i], I18N.cap(f.W.shor[i]), f), (i === 0 ? '< ' : i === 4 ? '> ' : '') + (f.W.dec === '.' ? v.replace(/,/g, '.') : v)]));
const links = '<ul class="refs"><li><a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-1, Sentinel-2</a></li><li><a href="https://registry.opendata.aws/sentinel-2-l2a-cogs/" target="_blank" rel="noopener">Sentinel-2 L2A, AWS Open Data</a></li><li><a href="https://data.egov.uz/" target="_blank" rel="noopener">data.egov.uz</a></li><li><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></li></ul>';
return {
uz: (M, f) => { const h = M.how, n = f.n0; return `
<h3>Xaritada nima bor</h3>
<p>Qoraqalpogʻistondagi ${n(M.n)} ta dala konturining har birida 2025-yil noyabrdan 2026-yil aprelgacha shoʻr yuvish suvi koʻringanmi, koʻringan boʻlsa qachon. Ekin turi 2026-yilniki, yaʼni bu shu ekin ekilishidan oldingi yuvish.</p>
<p><b>Natija dalaga chiqib tekshirilmagan.</b> Alohida bitta dala boʻyicha qaror qabul qilishdan oldin joyida koʻrish kerak.</p>
<h3>Qanday aniqlangan</h3>
<ul><li>Suv Sentinel-2 yoʻldoshining 10 metrlik suratlarida topilgan. Suv yashil nurni qaytaradi, qisqa infraqizil nurni esa deyarli butunlay yutadi, quruq tuproqda buning aksi. Noyabr–aprel uchun ${h.opt} kunlik surat ishlatilgan, bulutli qismlari hisobdan chiqarilgan.</li>
<li>Bulutli kunlarda Sentinel-1 radari yordam bergan, u bulut orqali ham koʻradi. Radar asosan suv kelgan sanani aniqlashtirgan.</li>
<li>Holat faqat dalaning necha foizini suv qoplaganiga qarab belgilangan. Shoʻrlanish indeksi holatga taʼsir qilmaydi:</li></ul>
${st(M, f, ['Holat', 'Qoida'])}
<h3>Qanchalik aniq</h3>
<p>Natija 3 metrlik Planet suratlarida koʻz bilan solishtirilgan:</p>
${tab(['Tekshiruv', 'Natija'], [['Shu kuni suv bosgani aniq koʻrinib turgan dalalar', `${h.p1[1]} tadan ${h.p1[0]} tasi topilgan`], ['Shu kuni quruq dalalar', `${h.p2[1]} tadan ${h.p2[0]} tasi xato suvli deb olingan`], ['“Yuvilmagan” deb topilgan paxta dalalari', `${h.p3[1]} tadan ${h.p3[0]} tasi quruq`], ['Suv faqat bitta suratda koʻringan dalalar', `${h.p4[3]} tadan ${h.p4[0]} tasi suvli, ${h.p4[1]} tasi juda nam, ${h.p4[2]} tasi quruq`]], 'wrap')}
<p>Oxirgi qatorga koʻra, suv faqat bir marta koʻringan dalaga kamroq ishonish kerak. Shuning uchun bunday dalalarga “yuqori” ishonch berilmagan.</p>
<h3>Shoʻrlanish indeksi nimani bildiradi</h3>
<p>Indeks koʻk va qizil nur qaytishidan hisoblanadi: √(koʻk × qizil). U yer yuzi qanchalik oqarganini koʻrsatadi, tuz foizini emas. Nam yer toʻq, quruq yer och koʻrinadi. Shuning uchun suvdan keyin indeks oshsa ham, kamaysa ham, bu tuz yuvilgan yoki yuvilmaganini isbotlamaydi. Indeks tuproq namunalari bilan deyarli bogʻliq chiqmadi (eng kuchli bogʻliqlik ${f.n2(h.r)}, toʻliq bogʻliqlik 1 boʻlardi).</p>
<h3>Tuproq shoʻrligi qayerdan olingan</h3>
<p>data.egov.uz saytidagi ${n(h.nam)} ta tuproq namunasidan har dala uchun hisoblangan taxminiy qiymat. Namunalar olingan sana koʻrsatilmagan. Baʼzi namunalarni yashirib qayta hisoblaganda daraja ${h.sinf} foiz dalada aynan, ${h.sinf1} foizida bir daraja farq bilan toʻgʻri chiqqan.</p>
${soil(M, f, ['Daraja', 'Quruq qoldiq, %'])}
<h3>Cheklovlar</h3>
<ul><li>Bulut sabab gʻarbiy tumanlarda 2026-yil 25-yanvar bilan 6-mart orasida yaroqli optik surat yoʻq. Bu oraliqda kelgan suvning sanasi radarga tayanadi yoki kechroq koʻrsatilgan boʻlishi mumkin.</li><li>Ikki surat orasida quyilib, singib ketgan suv koʻrinmay qolishi mumkin.</li><li>1 gektardan kichik dalada bitta piksel ham natijaga katta taʼsir qiladi.</li><li>“Boshqa ekin” va sholi yerida suv boshqa maqsadda ham quyilishi mumkin.</li><li>Sayt tez ochilishi uchun kontur chizigʻi 2 metrgacha soddalashtirilgan, suratlar siqilgan. Koʻrsatilgan raqamlar esa asl suratlardan hisoblangan.</li></ul>
<h3>Manbalar</h3>${links}`; },
en: (M, f) => { const h = M.how, n = f.n0; return `
<h3>What the map shows</h3>
<p>For each of ${n(M.n)} field outlines in Karakalpakstan: whether salt leaching water was seen from November 2025 to April 2026, and when. Crops are those of 2026, so this is the leaching done before that crop was sown.</p>
<p><b>The result has not been checked in the field.</b> Visit the place before you decide anything about a single field.</p>
<h3>How it was found</h3>
<ul><li>Water was found on 10-metre images from the Sentinel-2 satellite. Water reflects green light and absorbs almost all short-wave infrared light, while dry soil does the opposite. Images from ${h.opt} days between November and April were used, with the cloudy parts left out.</li>
<li>On cloudy days the Sentinel-1 radar helped, because it sees through clouds. It was used mainly to refine the date when water arrived.</li>
<li>The status depends only on how much of the field was covered by water. The salinity index does not affect it:</li></ul>
${st(M, f, ['Status', 'Rule'])}
<h3>How accurate it is</h3>
<p>The result was compared by eye with 3-metre Planet images:</p>
${tab(['Check', 'Result'], [['Fields clearly flooded on the same day', `${h.p1[0]} of ${h.p1[1]} were found`], ['Fields dry on the same day', `${h.p2[0]} of ${h.p2[1]} were wrongly taken as flooded`], ['Cotton fields marked “not leached”', `${h.p3[0]} of ${h.p3[1]} were dry`], ['Fields where water was seen on one image only', `of ${h.p4[3]}, ${h.p4[0]} were flooded, ${h.p4[1]} very wet, ${h.p4[2]} dry`]], 'wrap')}
<p>The last row means that a field seen under water only once deserves less trust. Such fields never get “high” confidence.</p>
<h3>What the salinity index means</h3>
<p>The index is calculated from reflected blue and red light: √(blue × red). It shows how white the ground looks, not the percentage of salt. Wet soil looks dark and dry soil looks light. So neither a rise nor a fall after the water proves that salt was or was not washed out. The index had almost no relation to the soil samples (correlation at most ${f.n2(h.r)}, where 1 would be a perfect match).</p>
<h3>Where soil salinity comes from</h3>
<p>It is an estimate for each field, calculated from ${n(h.nam)} soil samples published on data.egov.uz. The sampling date is not given there. When some samples were hidden and calculated again, the class was exact for ${h.sinf}% of them and within one class for ${h.sinf1}%.</p>
${soil(M, f, ['Class', 'Dry residue, %'])}
<h3>Limits</h3>
<ul><li>Because of clouds, the western districts have no usable optical image between 25 January and 6 March 2026. Dates of water in that gap rely on radar or may be shown too late.</li><li>Water that was given and soaked in between two images can be missed.</li><li>On fields smaller than 1 hectare a single pixel changes the result noticeably.</li><li>On “other crops” and rice, water may be given for other reasons.</li><li>To open quickly, the site simplifies outlines by up to 2 metres and compresses the images. The numbers shown were calculated from the original images.</li></ul>
<h3>Sources</h3>${links}`; },
ru: (M, f) => { const h = M.how, n = f.n0; return `
<h3>Что показывает карта</h3>
<p>Для каждого из ${n(M.n)} контуров полей Каракалпакстана: была ли с ноября 2025 по апрель 2026 года видна вода для промывки солей и когда. Культуры указаны за 2026 год, то есть это промывка перед их посевом.</p>
<p><b>Результат на полях не проверен.</b> Прежде чем принимать решение по отдельному полю, нужно посмотреть его на месте.</p>
<h3>Как это определено</h3>
<ul><li>Воду искали на снимках спутника Sentinel-2 с точностью 10 метров. Вода отражает зелёный свет и почти полностью поглощает коротковолновый инфракрасный, а сухая почва наоборот. С ноября по апрель использованы снимки за ${h.opt} дней, облачные части исключены.</li>
<li>В облачные дни помогал радар Sentinel-1: он видит сквозь облака. Радар в основном уточнял дату прихода воды.</li>
<li>Состояние зависит только от того, какую часть поля покрыла вода. Индекс засоления на него не влияет:</li></ul>
${st(M, f, ['Состояние', 'Правило'])}
<h3>Насколько это точно</h3>
<p>Результат сверили на глаз со снимками Planet с точностью 3 метра:</p>
${tab(['Проверка', 'Результат'], [['Поля, явно залитые в тот же день', `найдено ${h.p1[0]} из ${h.p1[1]}`], ['Поля, сухие в тот же день', `ошибочно приняты за залитые ${h.p2[0]} из ${h.p2[1]}`], ['Поля хлопка с отметкой «не промыто»', `сухие ${h.p3[0]} из ${h.p3[1]}`], ['Поля, где вода видна только на одном снимке', `из ${h.p4[3]}: залиты ${h.p4[0]}, очень влажные ${h.p4[1]}, сухие ${h.p4[2]}`]], 'wrap')}
<p>Последняя строка означает, что полю, где вода видна лишь однажды, стоит доверять меньше. Таким полям высокая уверенность не присваивается.</p>
<h3>Что означает индекс засоления</h3>
<p>Индекс считается по отражению синего и красного света: √(синий × красный). Он показывает, насколько белой выглядит поверхность, а не процент соли. Влажная почва темнее, сухая светлее. Поэтому ни рост, ни снижение индекса после воды не доказывают, что соль вымыта или осталась. С почвенными пробами индекс почти не связан (корреляция не выше ${f.n2(h.r)}, полная связь была бы 1).</p>
<h3>Откуда взята засоленность почвы</h3>
<p>Это оценка для каждого поля по ${n(h.nam)} почвенным пробам с сайта data.egov.uz. Дата отбора проб там не указана. Когда часть проб скрыли и рассчитали заново, класс совпал точно в ${h.sinf}${I18N.NB}% случаев и с разницей не больше одного класса в ${h.sinf1}${I18N.NB}%.</p>
${soil(M, f, ['Класс', 'Сухой остаток, %'])}
<h3>Ограничения</h3>
<ul><li>Из-за облаков в западных районах нет пригодных оптических снимков между 25 января и 6 марта 2026 года. Даты воды в этом промежутке опираются на радар или могут быть указаны позже настоящих.</li><li>Воду, которую дали и которая впиталась между двумя снимками, можно пропустить.</li><li>На полях меньше 1 гектара даже один пиксель заметно меняет результат.</li><li>На «прочих культурах» и рисе воду могли давать и для других целей.</li><li>Чтобы сайт открывался быстро, контуры упрощены до 2 метров, а снимки сжаты. Показанные числа рассчитаны по исходным снимкам.</li></ul>
<h3>Источники</h3>${links}`; }
};
})();
