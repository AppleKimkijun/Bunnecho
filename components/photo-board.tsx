import Link from "next/link";

const imgImage23 = "/img/photo-board/imgImage23.png";
const img1 = "/img/photo-board/img1.png";
const imgOriginalCameraButton = "/img/photo-board/imgOriginalCameraButton.png";
const imgOriginalShareButton = "/img/photo-board/imgOriginalShareButton.png";
const imgImage14 = "/img/photo-board/imgImage14.png";
const imgImage11 = "/img/photo-board/imgImage11.png";
const imgImage13 = "/img/photo-board/imgImage13.png";
const imgRectangle2 = "/img/photo-board/imgRectangle2.png";
const imgRectangle3 = "/img/photo-board/imgRectangle3.png";
const imgRectangle4 = "/img/photo-board/imgRectangle4.png";
const imgImage16 = "/img/photo-board/imgImage16.png";
const imgRectangle1 = "/img/photo-board/imgRectangle1.png";
const imgImage17 = "/img/photo-board/imgImage17.png";
const imgImage22 = "/img/photo-board/imgImage22.png";
const imgPolaroidWindow906X6451 = "/img/photo-board/imgPolaroidWindow906X6451.png";
const imgImage12 = "/img/photo-board/imgImage12.png";
const imgImage10 = "/img/photo-board/imgImage10.png";
const imgVector = "/img/photo-board/imgVector.svg";
const imgGroup = "/img/photo-board/imgGroup.svg";
const imgVector1 = "/img/photo-board/imgVector1.svg";
const imgVector2 = "/img/photo-board/imgVector2.svg";
const imgGroup1 = "/img/photo-board/imgGroup1.svg";
const imgGroup2 = "/img/photo-board/imgGroup2.svg";
const imgGroup3 = "/img/photo-board/imgGroup3.svg";
const imgVector3 = "/img/photo-board/imgVector3.svg";
const imgVector4 = "/img/photo-board/imgVector4.svg";
const imgGroup4 = "/img/photo-board/imgGroup4.svg";
const imgGroup5 = "/img/photo-board/imgGroup5.svg";
const imgGroup6 = "/img/photo-board/imgGroup6.svg";
const imgGroup7 = "/img/photo-board/imgGroup7.svg";
const imgVector5 = "/img/photo-board/imgVector5.svg";
const imgGroup8 = "/img/photo-board/imgGroup8.svg";
const imgGroup9 = "/img/photo-board/imgGroup9.svg";
const imgGroup10 = "/img/photo-board/imgGroup10.svg";
const imgGroup11 = "/img/photo-board/imgGroup11.svg";
const imgVector6 = "/img/photo-board/imgVector6.svg";
const imgRectangle = "/img/photo-board/imgRectangle.svg";
const imgGroup12 = "/img/photo-board/imgGroup12.svg";
const imgGroup13 = "/img/photo-board/imgGroup13.svg";
const imgVector7 = "/img/photo-board/imgVector7.svg";
const imgGroup14 = "/img/photo-board/imgGroup14.svg";
const imgGroup15 = "/img/photo-board/imgGroup15.svg";
const imgGroup16 = "/img/photo-board/imgGroup16.svg";
const imgGroup17 = "/img/photo-board/imgGroup17.svg";
const imgGroup18 = "/img/photo-board/imgGroup18.svg";

export const PHOTO_BOARD_ASSETS = [imgImage23, img1, imgOriginalCameraButton, imgOriginalShareButton, imgImage14, imgImage11, imgImage13, imgRectangle2, imgRectangle3, imgRectangle4, imgImage16, imgRectangle1, imgImage17, imgImage22, imgPolaroidWindow906X6451, imgImage12, imgImage10, imgVector, imgGroup, imgVector1, imgVector2, imgGroup1, imgGroup2, imgGroup3, imgVector3, imgVector4, imgGroup4, imgGroup5, imgGroup6, imgGroup7, imgVector5, imgGroup8, imgGroup9, imgGroup10, imgGroup11, imgVector6, imgRectangle, imgGroup12, imgGroup13, imgVector7, imgGroup14, imgGroup15, imgGroup16, imgGroup17, imgGroup18];

export function PhotoBoardBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative size-full">
      <div className="absolute flex h-[1085px] items-center justify-center left-[-70px] top-[-44px] w-[1582px]">
        <div className="flex-none rotate-90">
          <div className="h-[1582px] relative w-[1085px]">
            <div className="absolute inset-0 opacity-71 overflow-hidden pointer-events-none">
              <img alt="" className="absolute h-[143.99%] left-[-87.76%] max-w-none top-[-22%] w-[275.53%]" src={imgImage23} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhotoBoard({ photo, onShare, shareDisabled, error }: {
  photo: string | null;
  onShare: () => void;
  shareDisabled: boolean;
  error: string | null;
}) {
  return (
    <div className="relative size-full">
      <div className="absolute h-[698px] left-[85px] top-[144px] w-[1075px]">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={img1} />
      </div>
      <Link href="/" aria-label="Back to Camera" className="absolute left-[1201.5px] top-[369px] h-[106.5px] w-[225px] focus-visible:outline-2">
        <img src={imgOriginalCameraButton} alt="" className="size-full object-contain" />
      </Link>
      <button type="button" aria-label="Share" onClick={onShare} disabled={shareDisabled} className="absolute left-[1201.5px] top-[490.5px] h-[106.5px] w-[225px] enabled:cursor-pointer focus-visible:outline-2">
        <img src={imgOriginalShareButton} alt="" className="size-full object-contain" />
      </button>
      {error && <p role="alert" className="absolute left-[1201.5px] top-[610px] w-[225px] text-center text-sm text-red-800">{error}</p>}
      <div className="absolute drop-shadow-[1px_2px_3px_rgba(0,0,0,0.24)] h-[54.09px] left-[166px] overflow-clip top-[723px] w-[189.02px]">
        <div className="absolute inset-[0.46%_0.13%]">
          <div className="absolute inset-[-0.47%_-0.13%]">
            <img alt="" className="block max-w-none size-full" src={imgVector} />
          </div>
        </div>
        <div className="absolute contents inset-[0.46%_0.13%]">
          <div className="absolute inset-[0.46%_0.13%]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_87.37%_0.89%_12.63%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector1} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_87.37%_0.89%_12.63%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector2} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_18.82%_0.89%_81.18%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector1} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_18.82%_0.89%_81.18%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector2} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_62.44%_0.89%_37.56%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector1} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_62.44%_0.89%_37.56%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector2} />
          </div>
        </div>
        <div className="absolute inset-[58.33%_6.36%_0.89%_6.4%]">
          <div className="absolute inset-[0_-0.15%]">
            <img alt="" className="block max-w-none size-full" src={imgGroup1} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_43.74%_0.89%_56.26%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector1} />
          </div>
        </div>
        <div className="absolute inset-[0.04%_43.75%_0.89%_56.25%]">
          <div className="absolute inset-[0_-0.25px]">
            <img alt="" className="block max-w-none size-full" src={imgVector2} />
          </div>
        </div>
        <div className="absolute inset-[0.89%_4.17%_41.93%_4.46%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2} />
        </div>
        <div className="absolute inset-[8.49%_4.49%_8.67%_73.85%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup3} />
        </div>
        <div className="absolute inset-[8.49%_4.49%_8.67%_73.85%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup3} />
        </div>
      </div>
      <div className="absolute contents inset-[20.26%_78.79%_65.07%_9.52%]">
        <div className="absolute inset-[20.83%_79.19%_65.64%_9.89%]">
          <div className="absolute inset-[-5.27%_-4.24%]">
            <img alt="" className="block max-w-none size-full" src={imgVector3} />
          </div>
        </div>
        <div className="absolute inset-[21.48%_79.62%_66.31%_10.36%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector4} />
        </div>
        <div className="absolute inset-[26.09%_80.2%_71.52%_11.01%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup4} />
        </div>
        <div className="absolute inset-[30.46%_82.76%_68.36%_16.47%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup5} />
        </div>
        <div className="absolute contents inset-[20.26%_78.79%_65.07%_9.52%]">
          <div className="absolute inset-[20.26%_78.79%_65.07%_9.52%]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup6} />
          </div>
          <div className="absolute inset-[32.88%_82.41%_66.94%_17.48%]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup7} />
          </div>
        </div>
        <div className="absolute inset-[21.48%_79.62%_66.31%_10.36%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector5} />
        </div>
        <div className="absolute inset-[30.09%_83.67%_67.12%_14.72%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup8} />
        </div>
        <div className="absolute inset-[22.43%_83%_73.74%_13.84%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup9} />
        </div>
        <div className="absolute inset-[29.24%_81.4%_70.56%_12.2%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup10} />
        </div>
        <div className="absolute inset-[29.02%_81.8%_70.19%_12.72%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup11} />
        </div>
      </div>
      <div className="absolute flex h-[217.229px] items-center justify-center left-[137px] top-[479px] w-[135.03px]">
        <div className="flex-none rotate-[-3.3deg]">
          <div className="drop-shadow-[1px_2px_3px_rgba(0,0,0,0.24)] h-[210.485px] relative w-[123.106px]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img alt="" className="absolute h-[122.29%] left-[-81.12%] max-w-none top-[-9%] w-[222.38%]" src={imgImage14} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute drop-shadow-[1px_2px_3px_rgba(0,0,0,0.24)] h-[92px] left-[157px] top-[372px] w-[113px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[161.4%] left-[-15.71%] max-w-none top-[-30.7%] w-[131.43%]" src={imgImage11} />
        </div>
      </div>
      <div className="absolute left-[387px] top-[256px] h-[426px] w-[493px] bg-[#b5b5b5]">
        {/* Fill the transparent opening in the frame asset. */}
        <div className="absolute left-[8px] top-[27px] flex h-[341px] w-[479px] items-center justify-center text-xl text-white">
          {photo ? <img src={photo} alt="촬영한 사진" className="size-full object-cover" /> : "사진이 들어오는 곳"}
        </div>
      </div>
      <div className="absolute drop-shadow-[1px_2px_3px_rgba(0,0,0,0.24)] h-[80px] left-[264px] top-[429px] w-[81px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[172.21%] left-[-34.95%] max-w-none top-[-34.88%] w-[169.89%]" src={imgImage13} />
        </div>
      </div>
      <div className="absolute contents left-[905px] top-[251px]">
        <div className="absolute flex h-[127.278px] items-center justify-center left-[943.55px] top-[518.7px] w-[123.629px]">
          <div className="flex-none rotate-[-5.02deg]">
            <div className="h-[117.775px] relative w-[113.76px]">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgRectangle2} />
            </div>
          </div>
        </div>
        <div className="absolute flex h-[127.278px] items-center justify-center left-[933px] top-[398px] w-[123.629px]">
          <div className="flex-none rotate-[-5.02deg]">
            <div className="h-[117.775px] relative w-[113.76px]">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgRectangle3} />
            </div>
          </div>
        </div>
        <div className="absolute flex h-[127.278px] items-center justify-center left-[924px] top-[280px] w-[123.629px]">
          <div className="flex-none rotate-[-5.02deg]">
            <div className="h-[117.775px] relative w-[113.76px]">
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img alt="" className="absolute h-[125.42%] left-[0.48%] max-w-none top-[-17.97%] w-full" src={imgRectangle4} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[398.693px] items-center justify-center left-[905px] top-[251px] w-[174.058px]">
          <div className="flex-none rotate-[-5.02deg]">
            <div className="h-[387.875px] relative w-[140.667px]">
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img alt="" className="absolute h-[100.33%] left-[-22.49%] max-w-none top-[-0.17%] w-[155.62%]" src={imgImage16} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute contents inset-[22.2%_27.15%_66.38%_67.2%]" style={{ containerType: "size" }}>
        <div className="absolute contents inset-[22.2%_27.15%_66.38%_67.2%]" style={{ containerType: "size" }}>
          <div className="absolute contents inset-[22.2%_27.15%_66.38%_67.2%]" style={{ containerType: "size" }}>
            <div className="absolute flex inset-[22.2%_27.15%_66.38%_67.2%] items-center justify-center" style={{ containerType: "size" }}>
              <div className="flex-none h-[hypot(-24.4777cqw,87.7527cqh)] rotate-[12.01deg] w-[hypot(75.5223cqw,12.2473cqh)]">
                <div className="relative size-full">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector6} />
                </div>
              </div>
            </div>
            <div className="absolute contents inset-[22.59%_27.39%_66.77%_67.43%]" style={{ containerType: "size" }}>
              <div className="absolute contents inset-[19.45%_26.52%_63.93%_64.83%]" style={{ containerType: "size" }}>
                <div className="absolute contents inset-[19.45%_26.52%_63.93%_64.83%] mix-blend-hard-light" style={{ containerType: "size" }}>
                  <div className="absolute flex inset-[19.45%_26.52%_63.93%_64.83%] items-center justify-center mix-blend-hard-light" style={{ containerType: "size" }}>
                    <div className="flex-none h-[hypot(-23.0632cqw,86.8886cqh)] rotate-[12.01deg] w-[hypot(76.9368cqw,13.1114cqh)]">
                      <div className="mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[39.345px_30.83px] mask-size-[78.316px_104.509px] relative size-full" style={{ maskImage: `url("${imgRectangle}")` }}>
                        <div className="absolute inset-0 overflow-hidden pointer-events-none">
                          <img alt="" className="absolute left-0 max-w-none size-full top-0" src={imgRectangle1} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute contents inset-[23.13%_28.91%_67.6%_67.22%] mix-blend-hard-light" style={{ containerType: "size" }}>
                  <div className="absolute flex inset-[23.13%_28.91%_67.6%_67.22%] items-center justify-center mix-blend-hard-light" style={{ containerType: "size" }}>
                    <div className="flex-none h-[hypot(-29.9108cqw,90.4161cqh)] rotate-[12.01deg] w-[hypot(70.0892cqw,9.58394cqh)]">
                      <div className="mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[3.192px_-5.299px] mask-size-[78.316px_104.509px] relative size-full" style={{ maskImage: `url("${imgRectangle}")` }}>
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup12} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute contents inset-[22.2%_27.15%_66.38%_67.2%]" style={{ containerType: "size" }}>
              <div className="absolute flex inset-[22.2%_27.15%_66.38%_67.2%] items-center justify-center" style={{ containerType: "size" }}>
                <div className="flex-none h-[hypot(-24.4777cqw,87.7527cqh)] rotate-[12.01deg] w-[hypot(75.5223cqw,12.2473cqh)]">
                  <div className="relative size-full">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup13} />
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute flex inset-[22.59%_27.39%_66.77%_67.43%] items-center justify-center" style={{ containerType: "size" }}>
              <div className="flex-none h-[hypot(-24.9886cqw,88.0446cqh)] rotate-[12.01deg] w-[hypot(75.0114cqw,11.9554cqh)]">
                <div className="relative size-full">
                  <div className="absolute inset-[-0.46%_-1.36%_-1.99%_-2.29%]">
                    <img alt="" className="block max-w-none size-full" src={imgVector7} />
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute contents inset-[24.43%_27.91%_68.25%_68.2%]" style={{ containerType: "size" }}>
              <div className="absolute flex inset-[28.06%_28.95%_68.44%_69.3%] items-center justify-center" style={{ containerType: "size" }}>
                <div className="flex-none h-[hypot(-24.1905cqw,87.5841cqh)] rotate-[12.01deg] w-[hypot(75.8095cqw,12.4159cqh)]">
                  <div className="relative size-full">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup14} />
                  </div>
                </div>
              </div>
              <div className="absolute flex inset-[24.64%_29.18%_70.7%_68.48%] items-center justify-center" style={{ containerType: "size" }}>
                <div className="flex-none h-[hypot(-24.1838cqw,87.5801cqh)] rotate-[12.01deg] w-[hypot(75.8162cqw,12.4199cqh)]">
                  <div className="relative size-full">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup15} />
                  </div>
                </div>
              </div>
              <div className="absolute flex inset-[25.05%_27.91%_72.71%_70.73%] items-center justify-center" style={{ containerType: "size" }}>
                <div className="flex-none h-[hypot(-19.1096cqw,83.9294cqh)] rotate-[12.01deg] w-[hypot(80.8904cqw,16.0706cqh)]">
                  <div className="relative size-full">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup16} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute h-[40px] left-[135px] top-[672px] w-[39px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[139.39%] left-[-20.77%] max-w-none top-[-19.7%] w-[141.54%]" src={imgImage17} />
        </div>
      </div>
      <div className="absolute flex h-[53.081px] items-center justify-center left-[266.19px] top-[529.46px] w-[52.623px]">
        <div className="flex-none rotate-[26.11deg]">
          <div className="h-[40px] relative w-[39px]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img alt="" className="absolute h-[139.39%] left-[-20.77%] max-w-none top-[-19.7%] w-[141.54%]" src={imgImage17} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute h-[40px] left-[1037px] top-[733px] w-[39px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[139.39%] left-[-20.77%] max-w-none top-[-19.7%] w-[141.54%]" src={imgImage17} />
        </div>
      </div>
      <div className="absolute flex h-[63.634px] items-center justify-center left-[917.13px] top-[212.18px] w-[62.744px]">
        <div className="flex-none rotate-[-5.99deg]">
          <div className="h-[58px] relative w-[57px]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img alt="" className="absolute h-[139.39%] left-[-20.77%] max-w-none top-[-19.7%] w-[141.54%]" src={imgImage17} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[52.091px] items-center justify-center left-[407px] top-[743.01px] w-[51.87px]">
        <div className="flex-none rotate-[-29.4deg]">
          <div className="h-[38.453px] relative w-[37.87px]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img alt="" className="absolute h-[139.39%] left-[-20.77%] max-w-none top-[-19.7%] w-[141.54%]" src={imgImage17} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute h-[40px] left-[141px] top-[328px] w-[39px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[139.39%] left-[-20.77%] max-w-none top-[-19.7%] w-[141.54%]" src={imgImage17} />
        </div>
      </div>
      <div className="absolute drop-shadow-[1px_2px_3px_rgba(0,0,0,0.24)] h-[32px] left-[779px] top-[757px] w-[138px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[477.92%] left-[-5.42%] max-w-none top-[-188.96%] w-[110.84%]" src={imgImage22} />
        </div>
      </div>
      <div className="absolute h-[518px] left-[357px] top-[235px] w-[560px]">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgPolaroidWindow906X6451} />
      </div>
      <div className="absolute contents inset-[60.49%_76.48%_28.02%_17.86%]" style={{ containerType: "size" }}>
        <div className="absolute contents inset-[60.49%_76.48%_28.02%_17.86%]" style={{ containerType: "size" }}>
          <div className="absolute flex inset-[60.49%_76.48%_28.02%_17.86%] items-center justify-center" style={{ containerType: "size" }}>
            <div className="flex-none h-[hypot(-3.59213cqw,97.9679cqh)] rotate-[1.59deg] w-[hypot(96.4079cqw,2.03211cqh)]">
              <div className="relative size-full">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup17} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute flex inset-[65.68%_78.77%_29.17%_18.71%] items-center justify-center" style={{ containerType: "size" }}>
          <div className="flex-none h-[hypot(-3.61614cqw,97.9816cqh)] rotate-[1.59deg] w-[hypot(96.3839cqw,2.0184cqh)]">
            <div className="relative size-full">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup18} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute drop-shadow-[1px_2px_3px_rgba(0,0,0,0.24)] h-[204px] left-[826px] top-[591px] w-[275px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[153.97%] left-[-7.32%] max-w-none top-[-26.99%] w-[114.64%]" src={imgImage12} />
        </div>
      </div>
      <div className="absolute h-[101px] left-[387px] top-[163px] w-[125px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[129.58%] left-0 max-w-none top-[-18.11%] w-[108.02%]" src={imgImage10} />
        </div>
      </div>
      <a href="/share-face" target="_blank" rel="noopener noreferrer" aria-label="버네코 아지트 열기" className="absolute left-[144px] top-[199px] h-[144px] w-[177px] focus-visible:outline-2" />
    </div>
  );
}
