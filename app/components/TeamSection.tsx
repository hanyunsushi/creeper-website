"use client";
import { useRef, useEffect } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const TeamSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);



  useGSAP(
    () => {
      const profileImagesContainer = containerRef.current?.querySelector(".team-profile-images");
      const profileImages = containerRef.current?.querySelectorAll(".team-profile-images .team-img");
      const nameElements = containerRef.current?.querySelectorAll(".team-profile-names .team-name");
      const nameHeadings = containerRef.current?.querySelectorAll(".team-profile-names .team-name h1");

      if (!profileImagesContainer || !profileImages || !nameElements || !nameHeadings) return;

      // 使用更可靠的文字分割方法
      nameHeadings.forEach((heading) => {
        const text = heading.textContent || '';
        heading.innerHTML = '';
        [...text].forEach(char => {
          const span = document.createElement('span');
          span.textContent = char === ' ' ? '\u00A0' : char;
          span.classList.add('team-letter');
          span.style.display = 'inline-block';
          span.style.position = 'relative';
          span.style.willChange = 'transform';
          heading.appendChild(span);
        });
      });

      const defaultLetters = nameElements[0]?.querySelectorAll(".team-letter");
      if (defaultLetters && defaultLetters.length > 0) {
        gsap.set(defaultLetters, { y: "150%" });
      }

      if (window.innerWidth >= 900) {
        console.log(`Found ${profileImages.length} profile images and ${nameElements.length} name elements`);
        
        profileImages.forEach((img, index) => {
          const correspondingName = nameElements[index + 1];
          if (!correspondingName) {
            console.warn(`No corresponding name element found for image at index ${index}`);
            return;
          }
          
          console.log(`Setting up events for image ${index} with name element ${index + 1}`);
          const letters = correspondingName.querySelectorAll(".team-letter");

          img.addEventListener("mouseenter", () => {
            console.log(`Mouse enter on image ${index}`);
            gsap.to(img, {
              width: 140,
              height: 140,
              duration: 0.5,
              ease: "power4.out",
            });

            if (letters.length > 0) {
              gsap.to(letters, {
                y: "-100%",
                ease: "power4.out",
                duration: 0.75,
                stagger: {
                  each: 0.025,
                  from: "center",
                },
              });
            }
          });

          img.addEventListener("mouseleave", () => {
            console.log(`Mouse leave on image ${index}`);
            gsap.to(img, {
              width: 70,
              height: 70,
              duration: 0.5,
              ease: "power4.out",
            });

            if (letters.length > 0) {
              gsap.to(letters, {
                y: "0%",
                ease: "power4.out",
                duration: 0.75,
                stagger: {
                  each: 0.025,
                  from: "center",
                },
              });
            }
          });
        });

        if (profileImagesContainer && defaultLetters && defaultLetters.length > 0) {
          profileImagesContainer.addEventListener("mouseenter", () => {
            gsap.to(defaultLetters, {
              y: "0%",
              ease: "power4.out",
              duration: 0.75,
              stagger: {
                each: 0.025,
                from: "center",
              },
            });
          });

          profileImagesContainer.addEventListener("mouseleave", () => {
            gsap.to(defaultLetters, {
              y: "150%",
              ease: "power4.out",
              duration: 0.75,
              stagger: {
                each: 0.025,
                from: "center",
              },
            });
          });
        }
      }
    },
    { scope: containerRef }
  );

  const teamMembers = [
    "奶妈", "蜘蛛", "轮子妈", "琪亚娜", "凯隐", "异画师", "卡莎", "大飞娥", "吸血鬼", 
    "剑姬", "杰斯", "万豪", "niko", "宝石", "寡妇", "扇子妈", "ez", "奥巴马", 
    "太阳妈", "野狗帮主", "沙弥拉", "瑞尔", "德莱文", "佛爷哥", "wei", "小蛋糕", 
    "诺手狗", "乌鸦", "亏桑提", "蛇女", "塞拉斯", "洛", "寒冰", "洛伊", "光辉", 
    "妖姬", "男枪", "风女", "发条", "莫甘娜", "塞纳", "奎因", "男刀", "邦邦", 
    "卡特", "吴亦凡", "金克丝", "uzi", "许哥"
  ];

  return (
    <section className="team-section" ref={containerRef}>
      <style jsx>{`
        .team-section {
          position: relative;
          width: 100%;
          min-height: 70vh;
          background: transparent;
          color: #333;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 2.5rem;
          overflow: visible;
          margin: 4rem 0;
          padding: 2rem;
        }

        .team-profile-images {
          width: 100%;
          max-width: 720px;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          gap: 0;
        }

        .team-img {
          position: relative;
          width: 70px;
          height: 70px;
          padding: 5px;
          cursor: pointer;
          will-change: width, height;
          flex: 0 0 auto;
          z-index: 1;
        }

        .team-img img {
          border-radius: 0.5rem;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .team-profile-names {
          width: 100%;
          height: 12rem;
          overflow: hidden;
          position: relative;
          background: transparent;
        }

        .team-name h1 {
          position: absolute;
          width: 100%;
          text-align: center;
          text-transform: uppercase;
          font-family: "Barlow Condensed", -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 8rem;
          font-weight: 900;
          letter-spacing: -0.2rem;
          line-height: 1;
          color: #000;
          user-select: none;
          transform: translateY(150%);
        }

        .team-name.team-default h1 {
          color: #000;
          transform: translateY(-100%);
        }

        .team-letter {
          position: relative;
          transform: translateY(0%);
          will-change: transform;
          display: inline-block !important;
        }

        @media screen and (max-width: 900px) {
          .team-section {
            flex-direction: column-reverse;
          }

          .team-profile-images {
            flex-wrap: wrap;
            max-width: 90%;
            justify-content: center;
            gap: 0;
          }

          .team-img {
            width: 60px;
            height: 60px;
            padding: 2.5px;
          }

          .team-profile-names {
            height: 5rem;
          }

          .team-name h1 {
            font-size: 3rem;
            letter-spacing: 0;
            color: #000;
          }
        }
      `}</style>

      <div className="team-profile-images">
        {teamMembers.map((name, index) => (
          <div key={index} className="team-img">
            <img src={`/近亲联盟/${name}.png`} alt={name} />
          </div>
        ))}
      </div>

      <div className="team-profile-names">
        <div className="team-name team-default">
          <h1>team</h1>
        </div>
        {teamMembers.map((name, index) => (
          <div key={name} className="team-name">
            <h1>{name}</h1>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TeamSection; 