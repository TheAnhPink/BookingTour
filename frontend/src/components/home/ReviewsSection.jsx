import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
import { tourApi } from '../../api/tour/tourApi';
import './../../styles/home.css';

export default function ReviewsSection() {
  const { data: rawReviews, loading } = useFetch(homeApi.getLatestReviews);
  const [dbTourImages, setDbTourImages] = useState([]);

  const reviews = useMemo(() => {
    if (Array.isArray(rawReviews)) return rawReviews;
    if (Array.isArray(rawReviews?.content)) return rawReviews.content;
    return [];
  }, [rawReviews]);

  useEffect(() => {
    let active = true;
    tourApi
      .getTours({ trang: 0, size: 6 })
      .then((res) => {
        if (!active) return;
        const data = res?.data || {};
        const list = Array.isArray(data.content)
          ? data.content
          : Array.isArray(data)
          ? data
          : [];
        setDbTourImages(list);
      })
      .catch(() => {
        if (active) setDbTourImages([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const averageScore = useMemo(() => {
    if (reviews.length === 0) return '4.8';
    const sum = reviews.reduce((acc, item) => acc + (Number(item?.soSao) || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const featuredReview = reviews[0];
  const sideReviews = reviews.slice(1, 5);

  const featuredImage = useMemo(() => {
    if (featuredReview?.hinhAnhChinh) return featuredReview.hinhAnhChinh;
    if (featuredReview?.hinhAnh) return featuredReview.hinhAnh;

    const matchedTour = dbTourImages.find(
      (t) =>
        (featuredReview?.maTour && t.maTour === featuredReview.maTour) ||
        (featuredReview?.tenTour &&
          t.tenTour?.toLowerCase() === featuredReview.tenTour.toLowerCase())
    );
    if (matchedTour?.hinhAnhChinh) return matchedTour.hinhAnhChinh;

    const firstValid = dbTourImages.find((t) => Boolean(t?.hinhAnhChinh));
    return (
      firstValid?.hinhAnhChinh ||
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'
    );
  }, [featuredReview, dbTourImages]);

  // Đặt early return SAU tất cả các hooks
  if (loading || reviews.length === 0) {
    return null;
  }

  const renderStars = (soSao) => {
    const score = Math.max(1, Math.min(5, Number(soSao) || 5));
    return '★'.repeat(score) + '☆'.repeat(5 - score);
  };

  const getTourPath = (review) => {
    if (review?.maTour) return `/tour/${review.maTour}`;
    if (review?.tenTour) {
      return `/find-your-tour?tenTim=${encodeURIComponent(review.tenTour)}`;
    }
    return '/find-your-tour';
  };

  return (
    <section className="rv-section" aria-label="Đánh giá từ du khách">
      <div className="rv-inner-wide">
        <div className="rv-header">
          <div>
            <span className="rv-eyebrow">CẢM NHẬN THỰC TẾ</span>
            <h2>Đánh Giá Từ Du Khách</h2>
          </div>

          
        </div>

        <div className={`rv-bento-grid ${sideReviews.length === 0 ? 'is-single' : ''}`}>
          {featuredReview && (
            <article className="rv-featured-card">
              <Link to={getTourPath(featuredReview)} className="rv-featured-media">
                <img
                  src={featuredImage}
                  alt={featuredReview.tenTour || 'Hình ảnh hành trình du khách'}
                  loading="lazy"
                />
              </Link>

              <div className="rv-featured-body">
                <div className="rv-card-top">
                  <span className="rv-quote-mark" aria-hidden="true">“</span>
                  <div className="rv-rating-col">
                    <span className="rv-rating-label">Đánh giá tour</span>
                    <span className="rv-stars">{renderStars(featuredReview.soSao)}</span>
                  </div>
                </div>

                <p className="rv-comment rv-comment--featured">
                  {featuredReview.binhLuan}
                </p>

                <div className="rv-author-block">
                  <strong className="rv-author-name">
                    {featuredReview.tenNguoiDung || 'Khách hàng đã trải nghiệm'}
                  </strong>
                  {featuredReview.tenTour && (
                    <Link
                      to={getTourPath(featuredReview)}
                      className="rv-tour-link"
                    >
                      {featuredReview.tenTour}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          )}

          {sideReviews.length > 0 && (
            <div className="rv-sub-grid">
              {sideReviews.map((item, idx) => (
                <article
                  key={item.maDanhGia ?? idx}
                  className="rv-small-card"
                >
                  <div className="rv-card-top">
                    <span className="rv-quote-mark" aria-hidden="true">“</span>
                    <div className="rv-rating-col">
                      <span className="rv-rating-label">Đánh giá tour</span>
                      <span className="rv-stars">{renderStars(item.soSao)}</span>
                    </div>
                  </div>

                  <p className="rv-comment">{item.binhLuan}</p>

                  <div className="rv-author-block">
                    <strong className="rv-author-name">
                      {item.tenNguoiDung || 'Khách hàng đã trải nghiệm'}
                    </strong>
                    {item.tenTour && (
                      <Link to={getTourPath(item)} className="rv-tour-link">
                        {item.tenTour}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}